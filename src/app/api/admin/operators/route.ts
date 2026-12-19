import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const getAdmin = async (request: Request) => {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user?.email) {
    return null;
  }

  const user = await db.collection("user").findOne(
    { email: session.user.email },
    { projection: { email: 1, role: 1, isActive: 1 } }
  );

  if (!user || String(user.role || "CUSTOMER").toUpperCase() !== "ADMIN" || user.isActive === false) {
    return null;
  }

  return user;
};

const users = () => db.collection("user");

export async function GET(request: Request) {
  try {
    const admin = await getAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin access is required." },
        { status: 403 }
      );
    }

    const operators = await users()
      .find(
        { role: "OPERATOR" },
        {
          projection: {
            name: 1,
            email: 1,
            phone: 1,
            role: 1,
            isActive: 1,
            createdAt: 1,
          },
        }
      )
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      data: operators.map((operator) => ({
        ...operator,
        _id: String(operator._id),
        isActive: operator.isActive !== false,
      })),
    });
  } catch (error) {
    console.error("Get operators failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to retrieve operators." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin access is required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, email, phone, password } = body ?? {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    ) {
      return NextResponse.json(
        { success: false, message: "Provide a valid name, email, phone, and password (8–128 characters)." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await users().findOne({ email: normalizedEmail });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    await auth.api.signUpEmail({
      body: {
        name: name.trim(),
        email: normalizedEmail,
        password,
        phone: phone.trim(),
      },
    });

    const updateResult = await users().updateOne(
      { email: normalizedEmail },
      {
        $set: {
          role: "OPERATOR",
          isActive: true,
          updatedAt: new Date(),
        },
      }
    );

    if (updateResult.matchedCount !== 1) {
      throw new Error("Operator account was created but its role could not be assigned.");
    }

    const operator = await users().findOne(
      { email: normalizedEmail },
      {
        projection: {
          name: 1,
          email: 1,
          phone: 1,
          role: 1,
          isActive: 1,
          createdAt: 1,
        },
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: "Operator account created successfully.",
        data: operator ? { ...operator, _id: String(operator._id) } : null,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create operator failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create operator account. Check whether the email is already registered." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin access is required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, isActive } = body ?? {};

    if (typeof id !== "string" || !id.trim() || typeof isActive !== "boolean") {
      return NextResponse.json(
        { success: false, message: "A valid operator ID and active status are required." },
        { status: 400 }
      );
    }

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid operator ID." },
        { status: 400 }
      );
    }

    const operatorId = new ObjectId(id);
    const result = await users().updateOne(
      { _id: operatorId, role: "OPERATOR" },
      { $set: { isActive, updatedAt: new Date() } }
    );

    if (result.matchedCount !== 1) {
      return NextResponse.json(
        { success: false, message: "Operator not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: isActive ? "Operator activated successfully." : "Operator deactivated successfully.",
    });
  } catch (error) {
    console.error("Update operator failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update operator." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await getAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin access is required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id } = body ?? {};

    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { success: false, message: "A valid operator ID is required." },
        { status: 400 }
      );
    }

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid operator ID." },
        { status: 400 }
      );
    }

    const operatorId = new ObjectId(id);
    const result = await users().updateOne(
      { _id: operatorId, role: "OPERATOR" },
      { $set: { isActive: false, deletedAt: new Date(), updatedAt: new Date() } }
    );

    if (result.matchedCount !== 1) {
      return NextResponse.json(
        { success: false, message: "Operator not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Operator account deactivated. The account history has been preserved.",
    });
  } catch (error) {
    console.error("Delete operator failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to remove operator." },
      { status: 500 }
    );
  }
}
