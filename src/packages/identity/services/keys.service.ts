import { prisma } from "../../../config/db";
import { logger } from "../../../utils/logger";
import { generateKeyPair, exportJWK, JWK } from "jose";
import { Prisma } from "@prisma/client";

interface JwksKeyInput {
    kid: string;
    alg: "ES256" | "RS256";
    active?: boolean;
}
interface RotateKeyInput {
    kid: string;
    alg: "ES256" | "RS256";
}
interface GetJwksInput { }

async function createKeyPair(alg: "ES256" | "RS256") {
    const { publicKey, privateKey } = await generateKeyPair(alg);
    const publicJwk = await exportJWK(publicKey);
    const privateJwk = await exportJWK(privateKey);
    return { alg, publicJwk, privateJwk };
}

export async function createJwksKey(data: JwksKeyInput) {
    try {
        logger.info(`Creating JWKS key with alg=${data.alg}`);

        if (!data.alg) throw new Error("Algorithm is required");

        //generating the key pair once
        const { alg, publicJwk, privateJwk } = await createKeyPair(data.alg);


        const newKey = await prisma.jwksKey.create({
            data: {
                kid: data.kid,
                alg,
                publicJwk: publicJwk as Prisma.InputJsonValue,
                privateJwk: privateJwk as Prisma.InputJsonValue,
                active: data.active ?? false
            }
        });


        logger.info(`JWKS key created alg=${alg} active=${newKey.active}`);
        return newKey;
    } catch (error: any) {
        logger.error(`createJwksKey error: ${error.message}`);
        throw new Error(error.message);
    }
}

export async function rotateJwksKey(data: RotateKeyInput) {
    try {
        logger.info(`Rotating JWKS key with alg=${data.alg}`);
        await prisma.jwksKey.updateMany({ where: { active: true }, data: { active: false } });

        //generating the NEW key pair once
        const { alg, publicJwk, privateJwk } = await createKeyPair(data.alg);

        const newKey = await prisma.jwksKey.create({
            data: {
                kid: data.kid,
                alg,
                publicJwk: publicJwk as Prisma.InputJsonValue,
                privateJwk: privateJwk as Prisma.InputJsonValue,
                active: true
            }
        });

        logger.info(`JWKS rotation complete alg=${alg}`);
        return newKey;
    } catch (error: any) {
        logger.error(`rotateJwksKey error: ${error.message}`);
        throw new Error(error.message);
    }
}

export async function getPublicJwks(_data: GetJwksInput = {}) {
    try {
        logger.info("Fetching JWKS (public)");
        const keys = await prisma.jwksKey.findMany({
            select: { kid: true, alg: true, publicJwk: true, active: true }
        });

        return {
            keys: keys.map(k => ({
                ...k.publicJwk as JWK,
                kid: k.kid,
                alg: k.alg,
                use: "sig"
            }))
        };

    } catch (error: any) {
        logger.error(`getPublicJwks error: ${error.message}`);
        throw new Error(error.message);
    }
}

export async function getActivePrivateJwk() {
    try {

        const key = await prisma.jwksKey.findFirst({
            where: { active: true }
        });

        if (!key) throw new Error("No active signing key");
        return key;

    } catch (error: any) {
        logger.error(`getActivePrivateJwk error: ${error.message}`);
        throw new Error(error.message);
    }
}