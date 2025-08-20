import { prisma } from "../../../config/db";
import { Role, JwtClaims } from "../entities";
import { generateKeyPair, exportJWK, importJWK, SignJWT, jwtVerify, JWK } from "jose";


const ISS = process.env.JWT_ISS!;


export async function getActiveKey() {
    const key = await prisma.jwksKey.findFirst({ where: { active: true }, orderBy: { createdAt: "desc" } });
    if (!key) throw new Error("No active signing key");
    const jwk = (key.privateJwk as JWK);
    const cryptoKey = await importJWK(jwk, key.alg);

    return { kid: key.kid, alg: key.alg, cryptoKey };
}


export async function rotateKey() {
    const { publicKey, privateKey } = await generateKeyPair("RS256");
    const publicJwk = await exportJWK(publicKey);
    const privateJwk = await exportJWK(privateKey);
    const kid = `k_${Date.now()}`;


    await prisma.$transaction([
        prisma.jwksKey.updateMany({ data: { active: false }, where: { active: true } }),
        prisma.jwksKey.create({ data: { kid, alg: "RS256", publicJwk: JSON.parse(JSON.stringify(publicJwk)), privateJwk: JSON.parse(JSON.stringify(privateJwk)), active: true } })
    ]);


    return { kid };
}


export async function verifyJwt(token: string, audience?: string) {
    const keys = await prisma.jwksKey.findMany({});
    const jwks = keys.map(k => ({ kid: k.kid, alg: k.alg, jwk: k.publicJwk as JWK }));


    let lastErr: unknown;
    for (const k of jwks) {
        try {
            const key = await importJWK(k.jwk, k.alg);
            const { payload, protectedHeader } = await jwtVerify(token, key, { issuer: ISS, audience });
            return { payload, protectedHeader };
        } catch (e) { lastErr = e; }
    }
    throw lastErr;
}