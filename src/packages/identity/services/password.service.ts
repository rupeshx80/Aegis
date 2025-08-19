import * as argon2 from "argon2";
import { logger } from "../../../utils/logger";

export const hashPassword = async (plain: string): Promise<string | null> => {
  try {
    return await argon2.hash(plain);
  } catch (error) {
    logger.error({ err: error }, "Error hashing password");
    return null; 
  }
};

export const verifyPassword = async (hash: string, plain: string): Promise<boolean> => {
  try {
    return await argon2.verify(hash, plain);
  } catch (error) {
     logger.error({ err: error }, "Error verifying password");
    return false; 
  }
};