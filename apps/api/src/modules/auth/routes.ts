import { Hono } from "hono";
import { prisma, UserRole } from "@repo/database";
import { logger } from "@repo/logger";
import { supabaseAdmin } from "../common/supabase.js";
import type { AuthEnv } from "../common/auth.js";

export const authRoutes = new Hono<AuthEnv>();

authRoutes.post("/v1/auth/dev-verify-otp", async (c) => {
  if (process.env.NODE_ENV === "production") {
    return c.json({ error: "Not found" }, 404);
  }

  try {
    const body = await c.req.json().catch(() => ({}));
    const { email, password, name, phone, otp } = body as {
      email?: string;
      password?: string;
      name?: string;
      phone?: string;
      otp?: string;
    };

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return c.json({ error: "A valid email address is required" }, 400);
    }

    const cleanOtp = (otp ?? "").trim();
    if (cleanOtp !== "123456") {
      return c.json(
        {
          error:
            "Invalid verification code. For local testing without SMTP, please enter dummy OTP 123456.",
        },
        400,
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingDbUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { role: true },
    });
    if (existingDbUser && existingDbUser.role !== UserRole.CUSTOMER) {
      return c.json({ error: "Dev OTP cannot modify staff or admin accounts" }, 403);
    }

    const displayName = (name ?? "").trim() || normalizedEmail.split("@")[0] || "User";
    const userPhone = (phone ?? "").trim() || null;
    const userPassword = password || "Test@123456";

    // 1. Get or create Supabase Auth user with confirmed email
    let supabaseUserId: string;

    const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: normalizedEmail,
      password: userPassword,
      email_confirm: true,
      user_metadata: {
        full_name: displayName,
        phone: userPhone ?? "",
      },
    });

    if (!createError && created?.user) {
      supabaseUserId = created.user.id;
    } else {
      // User might already exist in Supabase Auth — search existing
      const { data: list, error: listError } = await supabaseAdmin.auth.admin.listUsers();
      if (listError) {
        logger.error(`Error listing users in Supabase: ${listError.message}`);
        return c.json({ error: `Supabase error: ${listError.message}` }, 500);
      }

      const existing = list.users.find(
        (u) => u.email?.toLowerCase() === normalizedEmail,
      );

      if (!existing) {
        logger.error(`Failed to create or find user in Supabase: ${createError?.message}`);
        return c.json(
          { error: createError?.message || "Failed to create Supabase user" },
          500,
        );
      }

      supabaseUserId = existing.id;

      // Ensure existing user has password updated and email confirmed
      const updatePayload: {
        email_confirm: boolean;
        password?: string;
        user_metadata?: Record<string, unknown>;
      } = {
        email_confirm: true,
        user_metadata: {
          ...(existing.user_metadata || {}),
          full_name: displayName,
          phone: userPhone ?? "",
        },
      };

      if (password) {
        updatePayload.password = password;
      }

      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
        existing.id,
        updatePayload,
      );

      if (updateError) {
        logger.warn(`Failed to update existing Supabase user: ${updateError.message}`);
      }
    }

    // 2. Upsert user in Prisma database
    const dbUser = await prisma.user.upsert({
      where: { email: normalizedEmail },
      update: {
        supabaseId: supabaseUserId,
        name: displayName,
        ...(userPhone ? { phone: userPhone } : {}),
      },
      create: {
        supabaseId: supabaseUserId,
        email: normalizedEmail,
        name: displayName,
        phone: userPhone,
        role: UserRole.CUSTOMER,
      },
    });

    logger.info(`Dev OTP verified successfully for user ${normalizedEmail} (ID: ${dbUser.id})`);

    return c.json({
      ok: true,
      message: "Verification successful",
      user: {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name,
      },
    });
  } catch (err) {
    logger.error(
      `dev-verify-otp error: ${err instanceof Error ? err.stack ?? err.message : String(err)}`,
    );
    return c.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      500,
    );
  }
});

authRoutes.post("/v1/auth/dev-send-otp", async (c) => {
  if (process.env.NODE_ENV === "production") {
    return c.json({ error: "Not found" }, 404);
  }
  return c.json({
    ok: true,
    message: "Test verification code is 123456",
  });
});
