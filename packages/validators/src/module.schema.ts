import { z } from "zod";

export const moduleSlugs = [
  "AUTH",
  "COMMUNICATIONS",
  "RESERVATIONS",
  "ASSEMBLY",
  "FINANCIAL",
  "DOCUMENT_LIBRARY",
  "MAINTENANCE",
  "VISITOR_AUTH",
  "ONBOARDING",
] as const;

export const moduleSlugSchema = z.enum(moduleSlugs);

export const toggleModuleSchema = z.object({
  conjuntoId: z.string().uuid(),
  moduleSlug: moduleSlugSchema,
  enabled: z.boolean(),
});

export type ModuleSlug = z.infer<typeof moduleSlugSchema>;
export type ToggleModuleInput = z.infer<typeof toggleModuleSchema>;
