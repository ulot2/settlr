import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting database cleanup...");
  
  // Delete all transactions
  const txCount = await prisma.transaction.deleteMany();
  console.log(`Deleted ${txCount.count} transactions.`);

  // Delete all invoices
  const invCount = await prisma.invoice.deleteMany();
  console.log(`Deleted ${invCount.count} invoices.`);

  // Delete all clients
  const clientCount = await prisma.client.deleteMany();
  console.log(`Deleted ${clientCount.count} clients.`);

  // Delete all freelancers
  const freelancerCount = await prisma.freelancer.deleteMany();
  console.log(`Deleted ${freelancerCount.count} freelancers.`);

  console.log("Database cleanup completed successfully.");
}

main()
  .catch((e) => {
    console.error("Error cleaning up database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
