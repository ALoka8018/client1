import "dotenv/config";
import { prisma, UserRole } from "@repo/database";

const email = process.argv[2];
const roleArg = (process.argv[3] ?? "SUPER_ADMIN").toUpperCase();
const role = roleArg === "ADMIN" ? UserRole.ADMIN : UserRole.SUPER_ADMIN;

if (!email) {
  console.error("Usage: tsx src/scripts/promoteUser.ts <email> [ADMIN|SUPER_ADMIN]");
  process.exit(1);
}

async function main() {
  const user = await prisma.user.findFirst({
    where: { email: { equals: email!.trim(), mode: "insensitive" } },
  });

  if (!user) {
    console.error(`User with email "${email}" not found in database.`);
    process.exit(1);
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { role },
  });

  console.log(`✅ Successfully updated ${updated.email} (${updated.name}) to role: ${updated.role}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
