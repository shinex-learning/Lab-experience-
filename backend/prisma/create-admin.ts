import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

async function main() {
  const email = process.env.PLATFORM_OWNER_EMAIL?.trim().toLowerCase();
  const fullName = process.env.PLATFORM_OWNER_FULL_NAME?.trim();
  const password = process.env.PLATFORM_OWNER_INITIAL_PASSWORD;
  if (!email || !fullName || !password || password.length < 12) {
    throw new Error('Set PLATFORM_OWNER_EMAIL, PLATFORM_OWNER_FULL_NAME, and PLATFORM_OWNER_INITIAL_PASSWORD (at least 12 characters).');
  }
  const prisma = new PrismaClient();
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error('That email already exists; this command will not change existing accounts.');
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.create({ data: { email, fullName, passwordHash, role: 'ADMIN', staffId: `OWNER-${Date.now()}` } });
    console.log(`Platform Owner account created for ${email}.`);
  } finally { await prisma.$disconnect(); }
}

main().catch((error) => { console.error(error.message || error); process.exitCode = 1; });
