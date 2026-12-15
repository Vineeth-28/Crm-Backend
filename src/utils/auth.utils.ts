import jwt from "jsonwebtoken";
import { JWT_SECRETS } from "../config/server.config.js";

export function generateJwt(payload: object): string {
  return jwt.sign(payload, JWT_SECRETS, { expiresIn: "1h" });
}

export function verifyJwt(token: string): jwt.JwtPayload | string {
  return jwt.verify(token, JWT_SECRETS);
}