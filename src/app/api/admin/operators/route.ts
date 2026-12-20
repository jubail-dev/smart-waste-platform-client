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
const requests = () => db.collection("collectionrequests");

const isValidOperatorId = (id: string) => ObjectId.isValid(id);

const getOperatorRequests = (operatorId: string) =>
  requests().find({ assignedOperator: operatorId });

export async function GET(request: Request) {
  try {
    const admin = await getAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin access is required." },
        { status: 403 }
      );
    }

    const url = new URL(request.url);
    const operatorId = url.searchParams.get("id");

    if (operatorId) {
      if (!isValidOperatorId(operatorId)) {
        return NextResponse.json(
          { success: false, message: "Invalid operator ID." },
          { status: 400 }
        );
      }

      const operator = await users().findOne(
        { _id: new ObjectId(operatorId), role: "OPERATOR" },
        {
          projection: {
            name: 1,
            email: 1,
            phone: 1,
            role: 1,
            isActive: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        }
      );

      if (!operator) {
        return NextResponse.json(
          { success: false, message: "Operator not found." },
          { status: 404 }
        );
      }

      const assignedRequests = await getOperatorRequests(operatorId)
        .sort({ createdAt: -1 })
        .toArray();

      const completedCount = assignedRequests.filter((item) => item.status === "COMPLETED").length;
      const inProgressCount = assignedRequests.filter((item) =>
        ["APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID"].includes(item.status)
      ).length;
      const collectedWeight = assignedRequests.reduce(
        (total, item) =>
          total +
          (Array.isArray(item.items)
            ? item.items.reduce(
                (itemTotal: number, wasteItem: { actualWeightKg?: number | null }) =>
                  itemTotal + (Number(wasteItem.actualWeightKg) || 0),
                0
              )
            : 0),
        0
      );

      const categoryTotals = new Map<string, number>();
      for (const assignedRequest of assignedRequests) {
        for (const wasteItem of assignedRequest.items || []) {
          const categoryName = String(wasteItem.categoryName || "Uncategorized");
          const weight = Number(wasteItem.actualWeightKg) || 0;
          categoryTotals.set(categoryName, (categoryTotals.get(categoryName) || 0) + weight);
        }
      }

      return NextResponse.json({
        success: true,
        data: {
          operator: {
            ...operator,
            _id: String(operator._id),
            isActive: operator.isActive !== false,
          },
          stats: {
            totalAssigned: assignedRequests.length,
            completed: completedCount,
            inProgress: inProgressCount,
            collectedWeightKg: Number(collectedWeight.toFixed(2)),
          },
          categoryPerformance: Array.from(categoryTotals.entries())
            .map(([categoryName, weightKg]) => ({
              categoryName,
              weightKg: Number(weightKg.toFixed(2)),
            }))
            .sort((a, b) => b.weightKg - a.weightKg),
          recentRequests: assignedRequests.slice(0, 8).map((item) => ({
            _id: String(item._id),
            requestNumber: item.requestNumber,
            status: item.status,
            areaName: item.areaName,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
            collectedWeightKg: Number(
              (item.items || []).reduce(
                (total: number, wasteItem: { actualWeightKg?: number | null }) =>
                  total + (Number(wasteItem.actualWeightKg) || 0),
                0
              ).toFixed(2)
            ),
          })),
        },
      });
    }

    const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(url.searchParams.get("limit") || "10", 10) || 10));
    const search = (url.searchParams.get("search") || "").trim().slice(0, 100);
    const status = url.searchParams.get("status") || "ALL";
    const requestedSortBy = url.searchParams.get("sortBy") || "createdAt";
    const sortOrder = url.searchParams.get("sortOrder") === "asc" ? 1 : -1;
    const allowedSortFields = ["name", "email", "createdAt"];

    if (!["ALL", "ACTIVE", "INACTIVE"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid operator status filter." },
        { status: 400 }
      );
    }

    if (!allowedSortFields.includes(requestedSortBy)) {
      return NextResponse.json(
        { success: false, message: "Invalid operator sort field." },
        { status: 400 }
      );
    }

    const filter: Record<string, unknown> = { role: "OPERATOR" };
    if (status === "ACTIVE") filter.isActive = { $ne: false };
    if (status === "INACTIVE") filter.isActive = false;
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\    const operators = await users()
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

    const requestCounts = await requests().aggregate([
      { $match: { assignedOperator: { $in: operators.map((operator) => String(operator._id)) } } },
      { $group: { _id: "$assignedOperator", count: { $sum: 1 } } },
    ]).toArray();
    const countByOperator = new Map<string, number>(
      requestCounts.map((entry) => [String(entry._id), Number(entry.count)] as [string, number])
    );

    return NextResponse.json({
      success: true,
      data: operators.map((operator) => ({
        ...operator,
        _id: String(operator._id),
        isActive: operator.isActive !== false,
        assignedRequestCount: countByOperator.get(String(operator._id)) || 0,
      })),
    });");
      const searchRegex = new RegExp(escaped, "i");
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
      ];
    }

    const [total, activeTotal, inactiveTotal, operators] = await Promise.all([
      users().countDocuments(filter),
      users().countDocuments({ role: "OPERATOR", isActive: { $ne: false } }),
      users().countDocuments({ role: "OPERATOR", isActive: false }),
      users()
        .find(filter, {
          projection: {
            name: 1,
            email: 1,
            phone: 1,
            role: 1,
            isActive: 1,
            createdAt: 1,
          },
        })
        .sort({ [requestedSortBy]: sortOrder, _id: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
    ]);

    const requestCounts = await requests().aggregate([
      { $match: { assignedOperator: { $in: operators.map((operator) => String(operator._id)) } } },
      { $group: { _id: "$assignedOperator", count: { $sum: 1 } } },
    ]).toArray();
    const countByOperator = new Map<string, number>(
      requestCounts.map((entry) => [String(entry._id), Number(entry.count)] as [string, number])
    );

    return NextResponse.json({
      success: true,
      data: operators.map((operator) => ({
        ...operator,
        _id: String(operator._id),
        isActive: operator.isActive !== false,
        assignedRequestCount: countByOperator.get(String(operator._id)) || 0,
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      summary: { total: activeTotal + inactiveTotal, active: activeTotal, inactive: inactiveTotal },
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

    if (typeof id !== "string" || !id.trim() || !isValidOperatorId(id)) {
      return NextResponse.json(
        { success: false, message: "A valid operator ID is required." },
        { status: 400 }
      );
    }

    const operatorId = new ObjectId(id);
    const operator = await users().findOne({ _id: operatorId, role: "OPERATOR" });

    if (!operator) {
      return NextResponse.json(
        { success: false, message: "Operator not found." },
        { status: 404 }
      );
    }

    const updates: Record<string, string | boolean | Date> = {
      updatedAt: new Date(),
    };

    if (typeof isActive === "boolean") {
      updates.isActive = isActive;
    }

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim() || body.name.trim().length > 100) {
        return NextResponse.json(
          { success: false, message: "Name must contain 1–100 characters." },
          { status: 400 }
        );
      }
      updates.name = body.name.trim();
    }

    if (body.phone !== undefined) {
      if (typeof body.phone !== "string" || !body.phone.trim() || body.phone.trim().length > 30) {
        return NextResponse.json(
          { success: false, message: "Phone number must contain 1–30 characters." },
          { status: 400 }
        );
      }
      updates.phone = body.phone.trim();
    }

    if (body.email !== undefined) {
      if (
        typeof body.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
      ) {
        return NextResponse.json(
          { success: false, message: "Provide a valid email address." },
          { status: 400 }
        );
      }

      const normalizedEmail = body.email.trim().toLowerCase();
      const existingEmail = await users().findOne({
        email: normalizedEmail,
        _id: { $ne: operatorId },
      });

      if (existingEmail) {
        return NextResponse.json(
          { success: false, message: "This email address is already in use." },
          { status: 409 }
        );
      }

      if (normalizedEmail !== String(operator.email || "").toLowerCase()) {
        updates.email = normalizedEmail;
        updates.emailVerified = false;
      }
    }

    if (Object.keys(updates).length === 1) {
      return NextResponse.json(
        { success: false, message: "No operator changes were provided." },
        { status: 400 }
      );
    }

    await users().updateOne({ _id: operatorId, role: "OPERATOR" }, { $set: updates });

    return NextResponse.json({
      success: true,
      message: typeof isActive === "boolean"
        ? (isActive ? "Operator activated successfully." : "Operator deactivated successfully.")
        : "Operator information updated successfully.",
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

    if (typeof id !== "string" || !id.trim() || !isValidOperatorId(id)) {
      return NextResponse.json(
        { success: false, message: "A valid operator ID is required." },
        { status: 400 }
      );
    }

    const operatorId = new ObjectId(id);
    const operator = await users().findOne({ _id: operatorId, role: "OPERATOR" });

    if (!operator) {
      return NextResponse.json(
        { success: false, message: "Operator not found." },
        { status: 404 }
      );
    }

    const assignedRequestCount = await requests().countDocuments({ assignedOperator: id });

    if (assignedRequestCount > 0) {
      await users().updateOne(
        { _id: operatorId, role: "OPERATOR" },
        { $set: { isActive: false, updatedAt: new Date() } }
      );

      return NextResponse.json({
        success: true,
        action: "DEACTIVATED",
        message: "This operator has assigned collection records, so the account was deactivated instead of deleted. All history has been preserved.",
      });
    }

    const userIdValues = [id, operatorId];
    await Promise.all([
      db.collection("session").deleteMany({ userId: { $in: userIdValues } }),
      db.collection("account").deleteMany({ userId: { $in: userIdValues } }),
    ]);
    await users().deleteOne({ _id: operatorId, role: "OPERATOR" });

    return NextResponse.json({
      success: true,
      action: "DELETED",
      message: "Unused operator account deleted successfully.",
    });
  } catch (error) {
    console.error("Delete operator failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to remove operator." },
      { status: 500 }
    );
  }
}
