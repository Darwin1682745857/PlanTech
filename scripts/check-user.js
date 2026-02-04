const prisma = require('../lib/db').default;

async function main(){
  const users = await prisma.users.findMany({ where: { email: 'user@example.com' } });
  console.log('found:', users.length)
  console.log(JSON.stringify(users, null, 2))
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect())
