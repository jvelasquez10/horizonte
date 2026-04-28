import { z } from "zod";

const serverEnvSchema = z.object({
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  // Publishable key (sb_publishable_...) -- replaces legacy anon JWT key
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  // Secret key (sb_secret_...) -- replaces legacy service_role JWT key
  // SECURITY REVIEW NEEDED: never expose to browser or include in client bundle
  SUPABASE_SECRET_KEY: z.string().min(1),
  // Database
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url(),
  // App
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

const clientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

function parseServerEnv() {
  const result = serverEnvSchema.safeParse(process.env);
  if (!result.success) {
    console.error("Invalid server environment variables:", result.error.flatten().fieldErrors);
    throw new Error("Invalid server environment configuration. Check .env.local.");
  }
  return result.data;
}

function parseClientEnv() {
  const result = clientEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env["NEXT_PUBLIC_SUPABASE_URL"],
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
    NEXT_PUBLIC_APP_URL: process.env["NEXT_PUBLIC_APP_URL"],
  });
  if (!result.success) {
    console.error("Invalid client environment variables:", result.error.flatten().fieldErrors);
    throw new Error("Invalid client environment configuration.");
  }
  return result.data;
}

// Server-only config -- never import this in client components
export const serverEnv = parseServerEnv();

// Client-safe config -- safe to import anywhere
export const clientEnv = parseClientEnv();
