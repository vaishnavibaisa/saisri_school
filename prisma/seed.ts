import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create Super Admin Account
  await prisma.user.upsert({
    where: { email: 'superadmin4@srisai.edu' },
    update: {},
    create: {
      email: 'superadmin4@srisai.edu',
      username: 'superadmin4',
      passwordHash: 'password789',
      role: 'ADMIN_4',
    },
  });

  // Create Student Account
  await prisma.user.upsert({
    where: { email: 'student1@srisai.edu' },
    update: {},
    create: {
      email: 'student1@srisai.edu',
      username: 'student1',
      passwordHash: 'password123',
      role: 'STUDENT',
    },
  });

  // Create Teacher Account
  await prisma.user.upsert({
    where: { email: 'teacher1@srisai.edu' },
    update: {},
    create: {
      email: 'teacher1@srisai.edu',
      username: 'teacher1',
      passwordHash: 'password456',
      role: 'TEACHER',
    },
  });

  console.log('Database seeded with authorized user accounts successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });