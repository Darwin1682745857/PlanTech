import { prisma } from '../lib/prisma.js';

(async () => {
  try {
    const users = await prisma.users.findMany({ where: { email: 'user@example.com' } });
    console.log('found:', users.length);
    console.log(JSON.stringify(users, null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
})();