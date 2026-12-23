import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = Number(process.env.PORT || 5000);

async function createInitialAdminIfConfigured() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const fullName = process.env.ADMIN_FULL_NAME?.trim();
  const password = process.env.ADMIN_PASSWORD;

  // Normal deployments can start without these one-time setup variables.
  if (!email && !fullName && !password) return;
  if (!email || !fullName || !password || password.length < 12) {
    throw new Error('Initial administrator setup requires ADMIN_EMAIL, ADMIN_FULL_NAME, and ADMIN_PASSWORD (at least 12 characters).');
  }

  const prisma = new PrismaClient();
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      console.log(`Initial administrator setup skipped: an account already exists for ${email}.`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.create({
      data: {
        email,
        fullName,
        passwordHash,
        role: 'ADMIN',
        staffId: `ADMIN-${Date.now()}`,
      },
    });
    console.log(`Initial administrator account created for ${email}.`);
  } finally {
    await prisma.$disconnect();
  }
}

app.use(helmet());
app.use(cors({
  origin: (process.env.FRONTEND_URL || 'http://localhost:3000').split(',').map((origin) => origin.trim()),
  credentials: true,
}));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Scenario 12 API', version: '1.0.0' });
});

app.use('/api', routes);
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(errorHandler);

async function startServer() {
  await createInitialAdminIfConfigured();
  app.listen(PORT, () => {
    console.log(`Scenario 12 API running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

startServer().catch((error) => {
  console.error('API startup failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

export default app;
