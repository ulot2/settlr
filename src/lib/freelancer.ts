import db from "./db";

/**
 * Helper to get the default Freelancer record.
 * Creates one if none exists in the database to support single-tenant MVP out-of-the-box.
 */
export async function getOrCreateDefaultFreelancer() {
  let freelancer = await db.freelancer.findFirst();
  
  if (!freelancer) {
    freelancer = await db.freelancer.create({
      data: {
        email: process.env.FREELANCER_EMAIL || "freelancer@example.com",
        businessName: process.env.FREELANCER_BUSINESS_NAME || "Default Freelancer Business",
      },
    });
    console.log(`[Freelancer Setup] Created default freelancer: ${freelancer.email} (${freelancer.id})`);
  }
  
  return freelancer;
}
