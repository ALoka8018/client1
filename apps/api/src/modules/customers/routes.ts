import { Hono } from "hono";
import { prisma } from "@repo/database";
import { requireAuth, type AuthEnv } from "../common/auth.js";
import { listDocuments } from "./documents.js";
import { listProperties, getPropertyHealth } from "./properties.js";

export const customersRoutes = new Hono<AuthEnv>();

customersRoutes.get("/v1/users/me", requireAuth, async (c) => {
  const user = c.get("user");
  const [totalBookings, activeBookings, completedBookings, totalProperties] = await Promise.all([
    prisma.booking.count({ where: { userId: user.id } }),
    prisma.booking.count({
      where: {
        userId: user.id,
        status: { in: ["REQUESTED", "CONFIRMED", "ASSIGNED", "EN_ROUTE", "IN_PROGRESS"] },
      },
    }),
    prisma.booking.count({ where: { userId: user.id, status: "COMPLETED" } }),
    prisma.property.count({ where: { userId: user.id } }),
  ]);

  return c.json({
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
    stats: {
      totalBookings,
      activeBookings,
      completedBookings,
      totalProperties,
    },
  });
});

customersRoutes.patch("/v1/users/me", requireAuth, async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => ({}));
  const { name, phone } = body as { name?: string; phone?: string };

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      ...(typeof name === "string" && name.trim() ? { name: name.trim() } : {}),
      ...(phone !== undefined ? { phone: phone ? String(phone).trim() : null } : {}),
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });

  return c.json(updated);
});

customersRoutes.get("/v1/documents", requireAuth, async (c) => {
  const result = await listDocuments(c.get("user"));
  return c.json(result);
});

customersRoutes.get("/v1/properties", requireAuth, async (c) => {
  const properties = await listProperties(c.get("user"));
  return c.json(properties);
});

customersRoutes.get("/v1/properties/:id/health", requireAuth, async (c) => {
  try {
    const metrics = await getPropertyHealth(c.get("user"), c.req.param("id")!);
    return c.json(metrics);
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : "Unable to load property health" }, 404);
  }
});
