// Deneme için oturum çerezi üretir: node --env-file=.env scripts/tok.mjs <email>
import { PrismaClient } from "@prisma/client";
import { SignJWT } from "jose";
const p = new PrismaClient();
const u = await p.user.findUniqueOrThrow({ where: { email: process.argv[2] } });
console.log(await new SignJWT({ uid: u.id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("1h").sign(new TextEncoder().encode(process.env.AUTH_SECRET)));
await p.$disconnect();
