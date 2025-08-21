import { Router } from "express";
import { createJwksKey, rotateJwksKey, getPublicJwks, getActivePrivateJwk } from "../services/keys.service";

const router = Router();

router.post("/create", async (req, res, next) => {
  try {
    const key = await createJwksKey(req.body);
    res.json(key);
  } catch (err) {
    next(err);
  }
});

router.post("/rotate", async (req, res, next) => {
  try {
    const key = await rotateJwksKey(req.body);
    res.json(key);
  } catch (err) {
    next(err);
  }
});

router.get("/.well-known/jwks.json", async (_req, res, next) => {
  try {
    const keys = await getPublicJwks();
    res.json(keys);
  } catch (err) {
    next(err);
  }
});

router.get("/keys/active", async (_req, res, next) => {
  try {
    const key = await getActivePrivateJwk();
    res.json(key);
  } catch (err) {
    next(err);
  }
});

export default router;