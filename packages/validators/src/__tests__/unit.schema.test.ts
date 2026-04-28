import { createUnitSchema, csvUnitRowSchema } from "../unit.schema";

// ── Factory helpers ──────────────────────────────────────────────────────────

const VALID_UUID = "123e4567-e89b-12d3-a456-426614174000";

const getValidCreateUnitInput = (overrides?: object) => ({
  conjuntoId: VALID_UUID,
  unitNumber: "101",
  coeficiente: 0.005,
  type: "residential" as const,
  ...overrides,
});

// ── createUnitSchema ─────────────────────────────────────────────────────────

describe("createUnitSchema", () => {
  describe("valid inputs", () => {
    it("should accept a minimal valid payload (no optional fields)", () => {
      const result = createUnitSchema.safeParse(getValidCreateUnitInput());
      expect(result.success).toBe(true);
    });

    it("should accept with optional floor and tower", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ floor: "1", tower: "Norte" })
      );
      expect(result.success).toBe(true);
    });

    it("should accept type=commercial", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ type: "commercial" })
      );
      expect(result.success).toBe(true);
    });

    it("should accept type=parking", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ type: "parking" })
      );
      expect(result.success).toBe(true);
    });

    it("should default type to residential when omitted", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ type: undefined })
      );
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.type).toBe("residential");
      }
    });

    it("should accept coeficiente boundary (just above 0)", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ coeficiente: 0.0001 })
      );
      expect(result.success).toBe(true);
    });

    it("should accept coeficiente boundary (= 1)", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ coeficiente: 1 })
      );
      expect(result.success).toBe(true);
    });
  });

  describe("conjuntoId validation", () => {
    it("should reject invalid UUID", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ conjuntoId: "not-a-uuid" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject missing conjuntoId", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ conjuntoId: undefined })
      );
      expect(result.success).toBe(false);
    });
  });

  describe("unitNumber validation", () => {
    it("should reject unitNumber shorter than 1 character", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ unitNumber: "" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject unitNumber longer than 20 characters", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ unitNumber: "A".repeat(21) })
      );
      expect(result.success).toBe(false);
    });
  });

  describe("coeficiente validation", () => {
    it("should reject coeficiente = 0 (must be positive)", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ coeficiente: 0 })
      );
      expect(result.success).toBe(false);
    });

    it("should reject coeficiente > 1", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ coeficiente: 1.001 })
      );
      expect(result.success).toBe(false);
    });

    it("should reject negative coeficiente", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ coeficiente: -0.1 })
      );
      expect(result.success).toBe(false);
    });
  });

  describe("type validation", () => {
    it("should reject unknown type value", () => {
      const result = createUnitSchema.safeParse(
        getValidCreateUnitInput({ type: "warehouse" })
      );
      expect(result.success).toBe(false);
    });
  });
});

// ── csvUnitRowSchema ─────────────────────────────────────────────────────────

describe("csvUnitRowSchema", () => {
  const getValidCsvRow = (overrides?: object) => ({
    unit_number: "101",
    coeficiente: "0.005",
    owner_name: "Carlos García",
    type: "residential" as const,
    ...overrides,
  });

  describe("valid rows", () => {
    it("should accept a minimal valid CSV row", () => {
      const result = csvUnitRowSchema.safeParse(getValidCsvRow());
      expect(result.success).toBe(true);
    });

    it("should coerce coeficiente from a numeric string to a number", () => {
      const result = csvUnitRowSchema.safeParse(
        getValidCsvRow({ coeficiente: "0.01" })
      );
      expect(result.success).toBe(true);
      if (result.success) {
        expect(typeof result.data.coeficiente).toBe("number");
        expect(result.data.coeficiente).toBe(0.01);
      }
    });

    it("should accept optional owner_name, owner_email, owner_phone", () => {
      const result = csvUnitRowSchema.safeParse(
        getValidCsvRow({
          owner_name: "Carlos García",
          owner_email: "carlos@example.com",
          owner_phone: "+573001234567",
        })
      );
      expect(result.success).toBe(true);
    });

    it("should accept optional floor and tower", () => {
      const result = csvUnitRowSchema.safeParse(
        getValidCsvRow({ floor: "2", tower: "Sur" })
      );
      expect(result.success).toBe(true);
    });
  });

  describe("invalid rows", () => {
    it("should reject non-numeric coeficiente string", () => {
      const result = csvUnitRowSchema.safeParse(
        getValidCsvRow({ coeficiente: "not_a_number" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject invalid owner_phone format", () => {
      const result = csvUnitRowSchema.safeParse(
        getValidCsvRow({ owner_phone: "invalid-phone" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject invalid type enum value", () => {
      const result = csvUnitRowSchema.safeParse(
        getValidCsvRow({ type: "other" })
      );
      expect(result.success).toBe(false);
    });
  });
});
