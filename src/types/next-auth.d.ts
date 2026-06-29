import { DefaultSession } from "next-auth";

declare module "next-auth" {
  /**
   * Extend the built-in session type to include custom fields
   * persisted via the Prisma adapter.
   */
  interface Session {
    user: {
      id: string;
      businessName?: string | null;
    } & DefaultSession["user"];
  }

  /** Extend the User type returned by the adapter */
  interface User {
    businessName?: string | null;
  }
}
