import type { User, Conjunto, ConjuntoModule, Unit, UnitResident } from "@repo/db";

export interface AuthUser {
  id: string;
  email: string | undefined;
  phone: string | undefined;
}

export interface AppUser extends User {
  conjuntos: ConjuntoWithModules[];
}

export interface ConjuntoWithModules extends Conjunto {
  modules: ConjuntoModule[];
}

export interface UnitWithResidents extends Unit {
  residents: (UnitResident & { user: User })[];
}

export interface ModuleAccessResult {
  hasAccess: boolean;
  reason?: "module_disabled" | "tier_restricted" | "not_authenticated";
}

export type { User, Conjunto, ConjuntoModule, Unit, UnitResident };
