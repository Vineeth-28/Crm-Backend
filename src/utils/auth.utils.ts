import jwt from 'jsonwebtoken'
import { JWT_SECRETS } from '../config/server.config.js';

export function generateJwt(obj:any):string {
    return jwt.sign(obj,JWT_SECRETS);
}