import jwt from "jsonwebtoken";

const SECRET = process.env.SESSION_SECRET ?? "safeguard-secret-key";

export interface JwtPayload {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET) as JwtPayload;
}
