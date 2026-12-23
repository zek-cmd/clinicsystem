// Seeded sample admin account.
// Run with: npx prisma db seed
//
// The password is stored as a scrypt hash, never as plain text.

import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

const SAMPLE_ADMIN = {
  username: "admin",
  password: "admin123",
  fullName: "Clinic Administrator",
  role: "admin",
};

async function main() {
  const password = hashPassword(SAMPLE_ADMIN.password);

  // upsert keeps the seed safe to run again: it updates the sample account
  // instead of failing on the unique username.
  const admin = await prisma.admin.upsert({
    where: { username: SAMPLE_ADMIN.username },
    update: {
      password,
      fullName: SAMPLE_ADMIN.fullName,
      role: SAMPLE_ADMIN.role,
      isActive: true,
    },
    create: {
      username: SAMPLE_ADMIN.username,
      password,
      fullName: SAMPLE_ADMIN.fullName,
      role: SAMPLE_ADMIN.role,
      isActive: true,
    },
  });

  console.log(`Seeded admin account: ${admin.username} (id ${admin.id}, role ${admin.role})`);
  console.log("Username: admin");
  console.log("Password: admin123");
  console.log("Change this password after the first login.");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
