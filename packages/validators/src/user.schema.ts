import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().regex(/^\+?[1-9]\d{7,14}$/).optional(),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: "Debe aceptar el tratamiento de datos personales (Ley 1581)" }),
  }),
  consentVersion: z.string().min(1),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().regex(/^\+?[1-9]\d{7,14}$/).optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
