export type Role = "admin" | "user" | "service";


export interface JwtClaims {
sub: string; 
tid: string; 
role: Role;
kid?: string; //signing key id
dev?: string | null; //device id
fph?: string | null; //device fingerprint hash
act?: string | null; //step-up level/act
}