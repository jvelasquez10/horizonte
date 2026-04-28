import {
  createConjuntoSchema,
  updateConjuntoSchema,
  setWhatsappCredentialsSchema,
} from "../conjunto.schema";

// ── Factory helpers ──────────────────────────────────────────────────────────

const getValidCreateConjuntoInput = (overrides?: object) => ({
  name: "Conjunto Residencial El Prado",
  address: "Calle 123 #45-67",
  city: "Bogotá",
  totalUnits: 100,
  ...overrides,
});

// ── TC-028: createConjuntoSchema ─────────────────────────────────────────────

describe("createConjuntoSchema", () => {
  describe("valid inputs", () => {
    it("should accept a fully valid payload", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput()
      );
      expect(result.success).toBe(true);
    });

    it("should accept minimum totalUnits boundary (1)", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ totalUnits: 1 })
      );
      expect(result.success).toBe(true);
    });

    it("should accept maximum totalUnits boundary (10000)", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ totalUnits: 10000 })
      );
      expect(result.success).toBe(true);
    });
  });

  describe("name validation", () => {
    it("should reject name shorter than 2 characters", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ name: "A" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject name longer than 200 characters", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ name: "A".repeat(201) })
      );
      expect(result.success).toBe(false);
    });

    it("should reject missing name", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ name: undefined })
      );
      expect(result.success).toBe(false);
    });
  });

  describe("address validation", () => {
    it("should reject address shorter than 5 characters", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ address: "AB" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject address longer than 300 characters", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ address: "A".repeat(301) })
      );
      expect(result.success).toBe(false);
    });
  });

  describe("city validation", () => {
    it("should reject city shorter than 2 characters", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ city: "B" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject city longer than 100 characters", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ city: "B".repeat(101) })
      );
      expect(result.success).toBe(false);
    });
  });

  describe("totalUnits boundary validation", () => {
    it("should reject totalUnits = 0", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ totalUnits: 0 })
      );
      expect(result.success).toBe(false);
    });

    it("should reject totalUnits = 10001", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ totalUnits: 10001 })
      );
      expect(result.success).toBe(false);
    });

    it("should reject negative totalUnits", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ totalUnits: -5 })
      );
      expect(result.success).toBe(false);
    });

    it("should reject non-integer totalUnits", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ totalUnits: 10.5 })
      );
      expect(result.success).toBe(false);
    });

    it("should reject missing totalUnits", () => {
      const result = createConjuntoSchema.safeParse(
        getValidCreateConjuntoInput({ totalUnits: undefined })
      );
      expect(result.success).toBe(false);
    });
  });
});

// ── updateConjuntoSchema ─────────────────────────────────────────────────────

describe("updateConjuntoSchema", () => {
  it("should accept an empty object (all fields optional)", () => {
    const result = updateConjuntoSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("should accept partial update (name only)", () => {
    const result = updateConjuntoSchema.safeParse({ name: "Nuevo Nombre" });
    expect(result.success).toBe(true);
  });

  it("should still enforce boundaries when fields are provided", () => {
    const result = updateConjuntoSchema.safeParse({ totalUnits: 0 });
    expect(result.success).toBe(false);
  });
});

// ── setWhatsappCredentialsSchema ─────────────────────────────────────────────

describe("setWhatsappCredentialsSchema", () => {
  const getValidWhatsappInput = (overrides?: object) => ({
    wabaId: "123456789",
    phoneNumberId: "987654321",
    whatsappAccessToken: "EAABCdef...longtoken",
    ...overrides,
  });

  it("should accept valid credentials", () => {
    const result = setWhatsappCredentialsSchema.safeParse(
      getValidWhatsappInput()
    );
    expect(result.success).toBe(true);
  });

  it("should reject missing wabaId", () => {
    const result = setWhatsappCredentialsSchema.safeParse(
      getValidWhatsappInput({ wabaId: undefined })
    );
    expect(result.success).toBe(false);
  });

  it("should reject empty wabaId", () => {
    const result = setWhatsappCredentialsSchema.safeParse(
      getValidWhatsappInput({ wabaId: "" })
    );
    expect(result.success).toBe(false);
  });

  it("should reject missing phoneNumberId", () => {
    const result = setWhatsappCredentialsSchema.safeParse(
      getValidWhatsappInput({ phoneNumberId: undefined })
    );
    expect(result.success).toBe(false);
  });

  it("should reject missing whatsappAccessToken", () => {
    const result = setWhatsappCredentialsSchema.safeParse(
      getValidWhatsappInput({ whatsappAccessToken: undefined })
    );
    expect(result.success).toBe(false);
  });

  it("should reject empty whatsappAccessToken", () => {
    const result = setWhatsappCredentialsSchema.safeParse(
      getValidWhatsappInput({ whatsappAccessToken: "" })
    );
    expect(result.success).toBe(false);
  });
});
