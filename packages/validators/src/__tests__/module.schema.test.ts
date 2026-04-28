import {
  moduleSlugs,
  moduleSlugSchema,
  toggleModuleSchema,
} from "../module.schema";

const VALID_UUID = "123e4567-e89b-12d3-a456-426614174000";

// ── moduleSlugSchema ─────────────────────────────────────────────────────────

describe("moduleSlugSchema", () => {
  it("should accept all valid module slugs", () => {
    for (const slug of moduleSlugs) {
      const result = moduleSlugSchema.safeParse(slug);
      expect(result.success).toBe(true);
    }
  });

  it("should reject an unknown slug", () => {
    const result = moduleSlugSchema.safeParse("billing");
    expect(result.success).toBe(false);
  });

  it("should reject an empty string", () => {
    const result = moduleSlugSchema.safeParse("");
    expect(result.success).toBe(false);
  });

  it("should reject a number", () => {
    const result = moduleSlugSchema.safeParse(123);
    expect(result.success).toBe(false);
  });

  it("should expose all slugs in the const array", () => {
    expect(Array.isArray(moduleSlugs)).toBe(true);
    expect(moduleSlugs.length).toBeGreaterThan(0);
  });
});

// ── toggleModuleSchema ───────────────────────────────────────────────────────

describe("toggleModuleSchema", () => {
  const getValidToggleInput = (overrides?: object) => ({
    conjuntoId: VALID_UUID,
    moduleSlug: moduleSlugs[0],
    enabled: true,
    ...overrides,
  });

  describe("valid inputs", () => {
    it("should accept enabled=true with the first module slug", () => {
      const result = toggleModuleSchema.safeParse(getValidToggleInput());
      expect(result.success).toBe(true);
    });

    it("should accept enabled=false", () => {
      const result = toggleModuleSchema.safeParse(
        getValidToggleInput({ enabled: false })
      );
      expect(result.success).toBe(true);
    });

    it("should accept every known module slug", () => {
      for (const slug of moduleSlugs) {
        const result = toggleModuleSchema.safeParse(
          getValidToggleInput({ moduleSlug: slug })
        );
        expect(result.success).toBe(true);
      }
    });
  });

  describe("invalid inputs", () => {
    it("should reject an invalid conjuntoId (not a UUID)", () => {
      const result = toggleModuleSchema.safeParse(
        getValidToggleInput({ conjuntoId: "not-a-uuid" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject a missing conjuntoId", () => {
      const result = toggleModuleSchema.safeParse(
        getValidToggleInput({ conjuntoId: undefined })
      );
      expect(result.success).toBe(false);
    });

    it("should reject an unknown module slug", () => {
      const result = toggleModuleSchema.safeParse(
        getValidToggleInput({ moduleSlug: "billing" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject a non-boolean enabled value", () => {
      const result = toggleModuleSchema.safeParse(
        getValidToggleInput({ enabled: "yes" })
      );
      expect(result.success).toBe(false);
    });

    it("should reject missing enabled", () => {
      const result = toggleModuleSchema.safeParse(
        getValidToggleInput({ enabled: undefined })
      );
      expect(result.success).toBe(false);
    });
  });
});
