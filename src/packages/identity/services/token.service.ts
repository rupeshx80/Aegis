import jwt from "jsonwebtoken";
import crypto from "crypto";
import prisma from "../../../config/db";
import { hashPassword } from "./password.service";

export async function generateAccessToken(user: any, jwk: any) {
  const privateKey = jwk.privateJwk as unknown as string;

  return jwt.sign(
    {
      sub: user.id,
      tenantId: user.tenantId,
      role: user.role,
    },
    privateKey,
    {
      algorithm: jwk.alg as jwt.Algorithm,
      expiresIn: "15m",
      keyid: jwk.kid,
    }
  );
}

export async function generateRefreshToken(userId: string) {
  const refreshToken = crypto.randomBytes(64).toString("hex");
  const refreshTokenHash = await hashPassword(refreshToken);

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: refreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  return refreshToken; // return plain token to client
}
