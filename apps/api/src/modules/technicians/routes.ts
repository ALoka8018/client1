import { Hono } from "hono";
import { prisma, UserRole, type TechnicianApplicationStatus } from "@repo/database";
import { supabaseAdmin } from "../common/supabase.js";
import {
  updateTechnicianJobStatusSchema,
  createTechnicianApplicationSchema,
  reviewTechnicianApplicationSchema,
} from "@repo/validation";
import { requireAuth, requireRole, ADMIN_ROLES, type AuthEnv } from "../common/auth.js";
import { rateLimit } from "../common/rateLimit.js";
import {
  listTechnicianJobs,
  updateTechnicianJobStatus,
  listTechnicianUsers,
  getTechnicianRating,
} from "./technician.js";
import {
  createTechnicianApplication,
  listTechnicianApplications,
  reviewTechnicianApplication,
} from "./technician-applications.js";

export const techniciansRoutes = new Hono<AuthEnv>();

techniciansRoutes.get(
  "/v1/technician/jobs",
  requireAuth,
  requireRole(UserRole.TECHNICIAN),
  async (c) => {
    const jobs = await listTechnicianJobs(c.get("user"));
    return c.json(jobs);
  },
);

techniciansRoutes.patch(
  "/v1/technician/jobs/:id/status",
  requireAuth,
  requireRole(UserRole.TECHNICIAN),
  async (c) => {
    const parsed = updateTechnicianJobStatusSchema.safeParse(await c.req.json());

    if (!parsed.success) {
      return c.json({ error: "Invalid job status payload", issues: parsed.error.issues }, 400);
    }

    try {
      const job = await updateTechnicianJobStatus(c.get("user"), c.req.param("id")!, parsed.data);
      return c.json(job);
    } catch (err) {
      return c.json({ error: err instanceof Error ? err.message : "Unable to update job" }, 400);
    }
  },
);

techniciansRoutes.get("/v1/admin/technicians", requireAuth, requireRole(...ADMIN_ROLES), async (c) => {
  const technicians = await listTechnicianUsers();
  return c.json(technicians);
});

techniciansRoutes.post("/v1/admin/technicians", requireAuth, requireRole(...ADMIN_ROLES), async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const { name, email, phone, password, active } = body as {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    active?: boolean;
  };

  if (!name || typeof name !== "string" || !name.trim()) {
    return c.json({ error: "Technician name is required" }, 400);
  }
  if (!email || typeof email !== "string" || !email.includes("@")) {
    return c.json({ error: "A valid technician email address is required" }, 400);
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  const cleanPhone = phone ? String(phone).trim() : null;
  const initialPassword = password && password.trim() ? password.trim() : "Tech@123456";

  try {
    // 1. Create or retrieve Supabase Auth user
    let supabaseUserId: string;
    const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: cleanEmail,
      password: initialPassword,
      email_confirm: true,
      user_metadata: {
        full_name: cleanName,
        phone: cleanPhone ?? "",
        role: UserRole.TECHNICIAN,
      },
    });

    if (!createError && created?.user) {
      supabaseUserId = created.user.id;
    } else {
      const { data: list, error: listError } = await supabaseAdmin.auth.admin.listUsers();
      if (listError) throw listError;
      const existing = list.users.find((u) => u.email?.toLowerCase() === cleanEmail);
      if (!existing) {
        throw new Error(createError?.message ?? "Unable to create authentication account");
      }
      supabaseUserId = existing.id;

      await supabaseAdmin.auth.admin.updateUserById(supabaseUserId, {
        password: initialPassword,
        user_metadata: {
          ...existing.user_metadata,
          full_name: cleanName,
          phone: cleanPhone ?? "",
          role: UserRole.TECHNICIAN,
        },
      });
    }

    // 2. Upsert in Prisma Database as TECHNICIAN with active TechnicianProfile
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { supabaseId: supabaseUserId },
        update: {
          role: UserRole.TECHNICIAN,
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
        },
        create: {
          supabaseId: supabaseUserId,
          email: cleanEmail,
          name: cleanName,
          phone: cleanPhone,
          role: UserRole.TECHNICIAN,
        },
      });

      const profile = await tx.technicianProfile.upsert({
        where: { userId: user.id },
        update: {
          active: active ?? true,
        },
        create: {
          userId: user.id,
          active: active ?? true,
        },
      });

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        active: profile.active,
      };
    });

    return c.json(result, 201);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : "Unable to create technician" },
      400,
    );
  }
});

techniciansRoutes.get(
  "/v1/technicians/:id/rating",
  requireAuth,
  requireRole(...ADMIN_ROLES),
  async (c) => {
    try {
      const rating = await getTechnicianRating(c.req.param("id")!);
      return c.json(rating);
    } catch (err) {
      return c.json({ error: err instanceof Error ? err.message : "Unable to load rating" }, 404);
    }
  },
);

techniciansRoutes.post(
  "/v1/technician-applications",
  rateLimit({ windowMs: 5 * 60 * 1000, max: 10 }),
  async (c) => {
    const parsed = createTechnicianApplicationSchema.safeParse(await c.req.json());

    if (!parsed.success) {
      return c.json(
        { error: "Invalid technician application payload", issues: parsed.error.issues },
        400,
      );
    }

    const application = await createTechnicianApplication(parsed.data);
    return c.json(application, 201);
  },
);

techniciansRoutes.get(
  "/v1/admin/technician-applications",
  requireAuth,
  requireRole(UserRole.SUPER_ADMIN),
  async (c) => {
    const status = c.req.query("status");
    const applications = await listTechnicianApplications(
      status ? (status as TechnicianApplicationStatus) : undefined,
    );
    return c.json(applications);
  },
);

techniciansRoutes.patch(
  "/v1/admin/technician-applications/:id",
  requireAuth,
  requireRole(UserRole.SUPER_ADMIN),
  async (c) => {
    const parsed = reviewTechnicianApplicationSchema.safeParse(await c.req.json());

    if (!parsed.success) {
      return c.json({ error: "Invalid review payload", issues: parsed.error.issues }, 400);
    }

    try {
      const application = await reviewTechnicianApplication(c.req.param("id")!, parsed.data);
      return c.json(application);
    } catch (err) {
      return c.json(
        { error: err instanceof Error ? err.message : "Unable to review application" },
        400,
      );
    }
  },
);
