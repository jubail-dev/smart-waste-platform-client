import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { db } from "@/lib/db";

export const auth = betterAuth({
  database: mongodbAdapter(db),

  baseURL: process.env.BETTER_AUTH_URL,

  secret: process.env.BETTER_AUTH_SECRET,

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          // Public registration creates Customers only. Notify active Admins
          // after Better Auth has successfully saved the new user.
          if (user.role !== "CUSTOMER") return;

          try {
            const admins = await db
              .collection("user")
              .find(
                { role: "ADMIN", isActive: { $ne: false } },
                { projection: { _id: 1 } }
              )
              .toArray();

            if (admins.length === 0) return;

            const now = new Date();
            const notifications = admins.map((admin) => ({
              recipient: String(admin._id),
              recipientRole: "ADMIN",
              title: "New customer registered",
              message: `${user.name || "A new customer"} (${user.email}) has created an EcoCycle account.`,
              type: "SYSTEM",
              relatedRequest: null,
              isRead: false,
              readAt: null,
              createdAt: now,
              updatedAt: now,
            }));

            await db.collection("notifications").insertMany(notifications);
          } catch (error) {
            // Notification failure must never undo a successful signup.
            console.error("New customer notification failed:", error);
          }
        },
      },
    },
  },

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "CUSTOMER",
        input: false,
      },
      phone: {
        type: "string",
        required: true,
        input: true,
      },
    },
  },

  plugins: [jwt()],
});
