import { z } from "zod";

export const createConjuntoSchema = z.object({
  name: z.string().min(2).max(200),
  address: z.string().min(5).max(300),
  city: z.string().min(2).max(100),
  totalUnits: z.number().int().min(1).max(10000),
});

export const updateConjuntoSchema = createConjuntoSchema.partial();

// SECURITY REVIEW NEEDED: validate and sanitize before storing; token must be encrypted
export const setWhatsappCredentialsSchema = z.object({
  wabaId: z.string().min(1).max(100),
  phoneNumberId: z.string().min(1).max(100),
  whatsappAccessToken: z.string().min(1),
});

export type CreateConjuntoInput = z.infer<typeof createConjuntoSchema>;
export type UpdateConjuntoInput = z.infer<typeof updateConjuntoSchema>;
export type SetWhatsappCredentialsInput = z.infer<typeof setWhatsappCredentialsSchema>;
