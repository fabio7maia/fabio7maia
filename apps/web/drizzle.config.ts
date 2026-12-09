import { defineConfig } from "drizzle-kit";

export default defineConfig({
	dialect: "sqlite",
	schema: ["./src/db/auth-schema.ts", "./src/editorial/schema.ts"],
	out: "./drizzle",
});
