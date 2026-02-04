import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  console.log("-----------------------------------------")
  console.log("AVAILABLE PRISMA MODELS:")
  // This prints every model name your client knows about
  console.log(Object.keys(prisma).filter(key => !key.startsWith('$') && !key.startsWith('_')))
  console.log("-----------------------------------------")
}

main()