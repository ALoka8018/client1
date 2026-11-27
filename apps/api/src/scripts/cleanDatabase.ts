import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure env variables are loaded from apps/api/.env or root client1/.env
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });
dotenv.config();

import { prisma, UserRole } from "@repo/database";
import { createClient } from "@supabase/supabase-js";

async function clean() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  let supabaseAdmin: ReturnType<typeof createClient> | null = null;
  if (supabaseUrl && supabaseServiceRoleKey) {
    supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  } else {
    console.warn("⚠️ SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing. Supabase Auth cleanup will be skipped.");
  }

  console.log("=== Inspecting Current Database State ===");

  const allUsers = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, supabaseId: true },
  });
  console.log(`Found ${allUsers.length} users in database:`);
  for (const u of allUsers) {
    console.log(` - [${u.role}] ${u.email} (${u.name})`);
  }

  // Preserve Super Admins: admin@seepagedoctor.com and user's verified accounts
  const superAdmins = allUsers.filter(
    (u) =>
      u.email.toLowerCase() === "admin@seepagedoctor.com" ||
      u.email.toLowerCase() === "kumaraloka7205@gmail.com" ||
      u.email.toLowerCase() === "mastichemistry@gmail.com",
  );
  const superAdminIds = new Set(superAdmins.map((u) => u.id));
  const superAdminEmails = new Set(superAdmins.map((u) => u.email.toLowerCase()));

  console.log(`\nPreserving Super Admin Accounts (${superAdmins.length}):`);
  for (const sa of superAdmins) {
    console.log(` * ${sa.email} [${sa.role}]`);
  }

  console.log("\n--- Cleaning Dummy Bookings, Invoices & Operational Test Data ---");

  // 1. Delete reviews
  const deletedReviews = await prisma.review.deleteMany({});
  console.log(`✓ Deleted ${deletedReviews.count} reviews.`);

  // 2. Delete maintenance records
  const deletedMaintenance = await prisma.maintenanceRecord.deleteMany({});
  console.log(`✓ Deleted ${deletedMaintenance.count} maintenance records.`);

  // 3. Delete invoices
  const deletedInvoices = await prisma.invoice.deleteMany({});
  console.log(`✓ Deleted ${deletedInvoices.count} invoices.`);

  // 4. Delete booking status events
  const deletedEvents = await prisma.bookingStatusEvent.deleteMany({});
  console.log(`✓ Deleted ${deletedEvents.count} booking status events.`);

  // 5. Delete booking attachments
  const deletedAttachments = await prisma.bookingAttachment.deleteMany({});
  console.log(`✓ Deleted ${deletedAttachments.count} booking attachments.`);

  // 6. Delete all bookings
  const deletedBookings = await prisma.booking.deleteMany({});
  console.log(`✓ Deleted ${deletedBookings.count} bookings.`);

  // 7. Delete technician profiles and applications
  const deletedTechProfiles = await prisma.technicianProfile.deleteMany({});
  console.log(`✓ Deleted ${deletedTechProfiles.count} technician profiles.`);

  const deletedTechApps = await prisma.technicianApplication.deleteMany({});
  console.log(`✓ Deleted ${deletedTechApps.count} technician applications.`);

  // 8. Delete support tickets & notifications
  const deletedTickets = await prisma.supportTicket.deleteMany({});
  console.log(`✓ Deleted ${deletedTickets.count} support tickets.`);

  const deletedNotifications = await prisma.notification.deleteMany({});
  console.log(`✓ Deleted ${deletedNotifications.count} notifications.`);

  // 9. Delete properties for non-superadmin users
  const deletedProperties = await prisma.property.deleteMany({
    where: {
      userId: {
        notIn: Array.from(superAdminIds),
      },
    },
  });
  console.log(`✓ Deleted ${deletedProperties.count} dummy user properties.`);

  // 10. Delete dummy users from Prisma
  const usersToDelete = allUsers.filter((u) => !superAdminIds.has(u.id));
  console.log(`\nRemoving ${usersToDelete.length} dummy/test user accounts from Prisma:`);
  for (const u of usersToDelete) {
    console.log(` - Removing: ${u.email} (${u.role})`);
  }

  const deletedUsers = await prisma.user.deleteMany({
    where: {
      id: {
        notIn: Array.from(superAdminIds),
      },
    },
  });
  console.log(`✓ Successfully deleted ${deletedUsers.count} dummy users from Prisma database.`);

  // 11. Clean up dummy users from Supabase Auth (except Super Admins)
  if (supabaseAdmin) {
    try {
      const { data: supabaseUserList, error: listErr } =
        await supabaseAdmin.auth.admin.listUsers();
      if (!listErr && supabaseUserList?.users) {
        console.log(`\nChecking Supabase Auth users (${supabaseUserList.users.length} total)...`);
        for (const su of supabaseUserList.users) {
          const email = su.email?.toLowerCase();
          if (email && !superAdminEmails.has(email)) {
            console.log(` - Deleting dummy Supabase auth user: ${email} (${su.id})`);
            await supabaseAdmin.auth.admin.deleteUser(su.id);
          }
        }
      }
    } catch (err) {
      console.warn("Supabase auth cleanup notice:", err);
    }
  }

  // 12. Ensure admin@seepagedoctor.com is firmly SUPER_ADMIN
  const defaultAdmin = await prisma.user.findUnique({
    where: { email: "admin@seepagedoctor.com" },
  });
  if (defaultAdmin && defaultAdmin.role !== UserRole.SUPER_ADMIN) {
    await prisma.user.update({
      where: { email: "admin@seepagedoctor.com" },
      data: { role: UserRole.SUPER_ADMIN },
    });
    console.log("✓ Confirmed admin@seepagedoctor.com is SUPER_ADMIN.");
  }

  console.log("\n=== Final Clean Database Summary ===");
  const remainingUsers = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true },
  });
  console.log(`Preserved Users (${remainingUsers.length}):`);
  for (const u of remainingUsers) {
    console.log(` * [${u.role}] ${u.email} (${u.name})`);
  }

  const remainingServices = await prisma.service.count();
  const remainingCategories = await prisma.serviceCategory.count();
  const remainingBookings = await prisma.booking.count();

  console.log(`Active Services catalog: ${remainingServices} services in ${remainingCategories} categories.`);
  console.log(`Bookings in system: ${remainingBookings} bookings.`);
  console.log("\nDatabase is completely clean and production-ready!");
}

clean()
  .catch((err) => {
    console.error("Cleanup error:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
