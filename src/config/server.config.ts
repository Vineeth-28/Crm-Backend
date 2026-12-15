import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

const envPath = fileURLToPath(new URL("../../.env", import.meta.url));

dotenv.config({ path: envPath, override: false });

export const PORT = Number(process.env.PORT || 3005);
export const SALT_ROUNDS= Number(process.env.SALT_ROUNDS || 10 )
export const JWT_SECRETS=process.env.JWT_SECRETS || 'dummy'
export const DATABASE_URL =
  process.env.DATABASE_URL || "mongodb://localhost:27017/CrmBackend";
export const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || "";
export const MAIL_FROM = process.env.MAIL_FROM || "";