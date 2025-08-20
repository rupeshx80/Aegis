export type Role = "admin" | "user" | "service";

export interface JwtClaims {
  sub: string; // user id
  tid: string; // tenant id
  role: Role;
  kid?: string; // signing key id
  dev?: string | null; // device id
  fph?: string | null; // device fingerprint hash (bound)
  act?: string | null; // step-up level/act (RFC 9207-like)
}