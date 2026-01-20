// This file is deprecated in Prisma 5 and kept only for reference if we upgrade back to Prisma 7.
// Since we downgraded to Prisma 5.10.2, this configuration is not used by the CLI.
// To fix the build error "Cannot find module 'prisma/config'", we comment out the import.

/*
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
*/
