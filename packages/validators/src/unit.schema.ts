import { z } from "zod";

export const createUnitSchema = z.object({
  conjuntoId: z.string().uuid(),
  unitNumber: z.string().min(1).max(20),
  floor: z.string().max(10).optional(),
  tower: z.string().max(50).optional(),
  coeficiente: z.number().positive().max(1),
  type: z.enum(["residential", "commercial", "parking"]).default("residential"),
});

// Schema for CSV bulk-import row (FR-058, FR-059)
export const csvUnitRowSchema = z.object({
  unit_number: z.string().min(1).max(20),
  floor: z.string().max(10).optional(),
  tower: z.string().max(50).optional(),
  coeficiente: z.coerce.number().positive().max(1),
  owner_name: z.string().min(2).max(100),
  owner_email: z.string().email().optional(),
  owner_phone: z.string().regex(/^\+?[1-9]\d{7,14}$/).optional(),
  type: z.enum(["residential", "commercial", "parking"]).default("residential"),
});

export type CreateUnitInput = z.infer<typeof createUnitSchema>;
export type CsvUnitRow = z.infer<typeof csvUnitRowSchema>;
