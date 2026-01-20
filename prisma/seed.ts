import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const username = 'laho'
  const password = 'laho123456789&'
  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await prisma.user.upsert({
    where: { username },
    update: {
        password_hash: hashedPassword,
    },
    create: {
      username,
      password_hash: hashedPassword,
      role: 'USER',
      must_change_password: false,
    },
  })
  console.log('Seeded user:', user.username)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
