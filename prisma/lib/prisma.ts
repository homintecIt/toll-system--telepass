import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../generated/prisma/client'

const prismaClientSingleton = () => {
  const adapter = new PrismaBetterSqlite3({ filePath: './local.db' })
  return new PrismaClient({ adapter })
}

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientSingleton | undefined
}

// Utilisation d'un singleton pour éviter de recréer le client à chaque hot reload
export const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

//if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
