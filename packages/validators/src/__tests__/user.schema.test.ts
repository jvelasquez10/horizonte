import { createUserSchema, updateUserSchema } from "../user.schema";

// ── Factory helpers ──────────────────────────────────────────────────────────

const getValidCreateUserInput = (overrides?: object) => ({
  name: "John Doe",
  email: "john@example.com",
  phone: "+573001234567",
  consentGiven: true as const,
  consentVersion: "v1",
  ...overrides,
});

// ── TC-026: createUserSchema ─────────────────────────────────────────────────

describe("createUserSchema", () => {
  describe("valid inputs", () => {
    it("should accept a fully valid payload", () => {
      const result = createUserSchema.safeParse(getValidCreateUserInput());
      expect(result.success).toBe(true);
    });

    it("should accept payload without optional phone", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ phone: undefined })
      );
      expect(result.success).toBe(true);
    });

    it("should accept phone without + prefix", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ phone: "3001234567" })
      );
      expect(result.success).toBe(true);
    });
  });

  describe("name validation", () => {
    it("should reject name shorter than 2 characters", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ name: "A" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject name longer than 100 characters", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ name: "A".repeat(101) })
      );
      expect(result.success).toBe(false);
    });

    it("should reject missing name", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ name: undefined })
      );
      expect(result.success).toBe(false);
    });
  });

  describe("email validation", () => {
    it("should reject an invalid email format", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ email: "not_an_email" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject email missing TLD", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ email: "user@nodomain" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject missing email", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ email: undefined })
      );
      expect(result.success).toBe(false);
    });
  });

  describe("phone validation", () => {
    it("should reject a phone number that is too short", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ phone: "123" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject a phone number that is too long (> 15 digits)", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ phone: "+5712345678901234" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject a phone starting with 0 (regex requires [1-9] after optional +)", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ phone: "+0123456789" })
      );
      expect(result.success).toBe(false);
    });
  });

  describe("consent validation (Ley 1581)", () => {
    it("should reject consentGiven=false with a descriptive Spanish error message", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ consentGiven: false })
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        const consentError = result.error.issues.find((i) =>
          i.path.includes("consentGiven")
        );
        expect(consentError?.message).toContain("Ley 1581");
      }
    });

    it("should reject missing consentGiven", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ consentGiven: undefined })
      );
      expect(result.success).toBe(false);
    });

    it("should reject missing consentVersion", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ consentVersion: undefined })
      );
      expect(result.success).toBe(false);
    });

    it("should reject empty string consentVersion", () => {
      const result = createUserSchema.safeParse(
        getValidCreateUserInput({ consentVersion: "" })
      );
      expect(result.success).toBe(false);
    });
  });
});

// ── TC-027: updateUserSchema ─────────────────────────────────────────────────

describe("updateUserSchema", () => {
  it("should accept an empty object (all fields optional)", () => {
    const result = updateUserSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("should accept name-only update", () => {
    const result = updateUserSchema.safeParse({ name: "Jane Doe" });
    expect(result.success).toBe(true);
  });

  it("should accept phone-only update", () => {
    const result = updateUserSchema.safeParse({ phone: "+573109876543" });
    expect(result.success).toBe(true);
  });

  it("should accept both name and phone", () => {
    const result = updateUserSchema.safeParse({
      name: "Jane Doe",
      phone: "+573109876543",
    });
    expect(result.success).toBe(true);
  });

  it("should still reject invalid name when provided", () => {
    const result = updateUserSchema.safeParse({ name: "X" });
    expect(result.success).toBe(false);
  });

  it("should still reject invalid phone when provided", () => {
    const result = updateUserSchema.safeParse({ phone: "123" });
    expect(result.success).toBe(false);
  });

  it("should not accept email field (not in updateUserSchema)", () => {
    // email is intentionally absent from update schema — extra keys are stripped by Zod by default
    const result = updateUserSchema.safeParse({
      email: "new@example.com",
      name: "Jane",
    });
    // Zod strips unknown keys — parse succeeds but email is not in output
    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).email).toBeUndefined();
    }
  });
});
