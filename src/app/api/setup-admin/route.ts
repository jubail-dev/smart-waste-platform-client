import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";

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
  let setupLockAcquired = false;

  try {
    const expectedSecret = process.env.INITIAL_ADMIN_SETUP_SECRET;
    const providedSecret = request.headers.get("x-admin-setup-secret");

    if (!getSecretMatches(providedSecret, expectedSecret)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid setup credentials.",
        },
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

    const setupLocks = db.collection("system_settings");

    try {
      await setupLocks.insertOne({
        _id: "initial-admin-setup",
        status: "IN_PROGRESS",
        createdAt: new Date(),
      });
      setupLockAcquired = true;
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Initial Admin setup has already been completed or is currently in progress.",
          },
          { status: 409 }
        );
      }

      throw error;
    }

    const users = db.collection("user");
    const existingAdmin = await users.findOne({ role: "ADMIN" });

    if (existingAdmin) {
      await setupLocks.updateOne(
        { _id: "initial-admin-setup" },
        { $set: { status: "COMPLETED", completedAt: new Date() } }
      );

      return NextResponse.json(
        {
          success: false,
          message: "An Admin account already exists. Initial setup is disabled.",
        },
        { status: 409 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await auth.api.signUpEmail({
      body: {
        name: name.trim(),
        email: normalizedEmail,
        password,
        phone: phone.trim(),
      },
    });

    const createdUserId = result?.user?.id;

    if (!createdUserId) {
      throw new Error("Better Auth did not return the newly created user ID.");
    }

    const roleUpdate = await users.updateOne(
      { _id: createdUserId, email: normalizedEmail, role: { $ne: "ADMIN" } },
      { $set: { role: "ADMIN", updatedAt: new Date() } }
    );

    if (roleUpdate.modifiedCount !== 1) {
      throw new Error("The new account could not be assigned the Admin role.");
    }

    await setupLocks.updateOne(
      { _id: "initial-admin-setup" },
      {
        $set: {
          status: "COMPLETED",
          adminUserId: createdUserId,
          completedAt: new Date(),
        },
      }
    );

    return NextResponse.json(
      {
        success: true,
        message:
          "Initial Admin account created successfully. You can now sign in using the Admin credentials.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Initial Admin setup failed:", error);

    // Keep the lock after setup starts. This prevents a second setup attempt
    // if account creation succeeded but a later database operation failed.
    if (!setupLockAcquired) {
      return NextResponse.json(
        {
          success: false,
          message: "Initial Admin setup could not be completed.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Initial Admin setup failed after it started. Do not retry blindly; check the user and setup records first.",
      },
      { status: 500 }
    );
  }
}
