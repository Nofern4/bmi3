import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.create({
    data: {
      username: "testuser",
      password_hash: "test",
      role: "USER",
      is_active: true,
      must_change_password: true,
    },
  });

  const record = await prisma.bMIRecord.create({
    data: {
      user_id: user.id,
      weight: 70,
      height: 170,
      bmi: 70 / (1.7 * 1.7),
      category: "ปกติ",
      record_date: new Date(),
    },
  });

  const users = await prisma.user.findMany({
    include: { bmiRecords: true },
  });

  console.log(
    "Users in database:",
    users.map((u) => ({
      id: u.id,
      username: u.username,
      records: u.bmiRecords.length,
    })),
  );
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
