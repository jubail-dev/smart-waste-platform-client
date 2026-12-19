import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const getSecretMatches = (
  providedSecret: string | null,
  expectedSecret: string | undefined
): boolean => {
  if (!providedSecret || !expectedSecret) {
    return false;
  }

  const provided = Buffer.from(providedSecret);
  const expected = Buffer.from(expectedSecret);

  return (
    provided.length === expected.length &&
    timingSafeEqual(provided, expected)
  );
};

export async function POST(request: Request) {
  try {
    const expectedSecret = process.env.INITIAL_ADMIN_SETUP_SECRET;
    const providedSecret = request.headers.get("x-admin-setup-secret");

    if (!getSecretMatches(providedSecret, expectedSecret)) {
      return NextResponse.json(
        { success: false, message: "Invalid setup credentials." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, email, password, phone } = body ?? {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128 ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please provide a valid name, email, password (8–128 characters), and phone number.",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const setupLocks = db.collection<{
      _id: string;
      status?: string;
      targetEmail?: string;
      createdAt?: Date;
      completedAt?: Date;
      adminUserId?: ObjectId;
    }>("system_settings");
    const users = db.collection("user");
    const lockId = "initial-admin-setup";

    const existingAdmin = await users.findOne({ role: "ADMIN" });

    if (existingAdmin) {
      await setupLocks.updateOne(
        { _id: lockId },
        {
          $set: {
            status: "COMPLETED",
            completedAt: new Date(),
          },
        }
      );

      return NextResponse.json(
        {
          success: false,
          message: "An Admin account already exists. Initial setup is disabled.",
        },
        { status: 409 }
      );
    }

    let lockAcquired = false;

    try {
      await setupLocks.insertOne({
        _id: lockId,
        status: "IN_PROGRESS",
        targetEmail: normalizedEmail,
        createdAt: new Date(),
      });
      lockAcquired = true;
    } catch (error) {
      if (
        typeof error !== "object" ||
        error === null ||
        !("code" in error) ||
        error.code !== 11000
      ) {
        throw error;
      }

      const existingLock = await setupLocks.findOne({ _id: lockId });

      if (!existingLock || existingLock.status !== "IN_PROGRESS") {
        return NextResponse.json(
          {
            success: false,
            message: "Initial Admin setup has already been completed.",
          },
          { status: 409 }
        );
      }

      // Recover only when the account from the interrupted attempt already exists.
      // Never call signUpEmail again during recovery.
      const interruptedUser = await users.findOne({ email: normalizedEmail });

      if (!interruptedUser) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Setup is in progress. The target account was not found, so manual verification is required before retrying.",
          },
          { status: 409 }
        );
      }

      lockAcquired = true;
    }

    let targetUser = await users.findOne({ email: normalizedEmail });

    if (!targetUser) {
      if (!lockAcquired) {
        throw new Error("The initial Admin setup lock was not acquired.");
      }

      await auth.api.signUpEmail({
        body: {
          name: name.trim(),
          email: normalizedEmail,
          password,
          phone: phone.trim(),
        },
      });

      targetUser = await users.findOne({ email: normalizedEmail });
    }

    if (!targetUser) {
      throw new Error("The Admin account could not be found after signup.");
    }

    const roleUpdate = await users.updateOne(
      { email: normalizedEmail, role: { $ne: "ADMIN" } },
      { $set: { role: "ADMIN", updatedAt: new Date() } }
    );

    if (roleUpdate.matchedCount !== 1) {
      const verifiedAdmin = await users.findOne({
        email: normalizedEmail,
        role: "ADMIN",
      });

      if (!verifiedAdmin) {
        throw new Error("The target account could not be assigned the Admin role.");
      }
    }

    const completedUser = await users.findOne({
      email: normalizedEmail,
      role: "ADMIN",
    });

    if (!completedUser) {
      throw new Error("Admin role verification failed.");
    }

    await setupLocks.updateOne(
      { _id: lockId },
      {
        $set: {
          status: "COMPLETED",
          targetEmail: normalizedEmail,
          adminUserId: completedUser._id,
          completedAt: new Date(),
        },
      }
    );

    return NextResponse.json(
      {
        success: true,
        message:
          "Initial Admin setup completed successfully. You can now sign in using the Admin credentials.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Initial Admin setup failed:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Initial Admin setup could not be completed. Check the user and setup records before retrying.",
      },
      { status: 500 }
    );
  }
}
