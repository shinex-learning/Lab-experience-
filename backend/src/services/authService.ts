/**
 * Auth Service – registration, login, password hashing
 * Maps to User login and account management responsibilities.
 */
import { prisma } from '../utils/prisma';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { Role } from '@prisma/client';

interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  role: Role;
  matricNumber?: string;
  staffId?: string;
}

export class AuthService {
  async register(input: RegisterInput) {
    const { email, password, fullName, role, matricNumber, staffId } = input;

    if (role && role !== 'STUDENT') {
      throw Object.assign(new Error('Invalid role for self-registration'), { status: 400 });
    }

    if (!matricNumber?.trim()) {
      throw Object.assign(new Error('Matriculation number is required for students'), { status: 400 });
    }
    const assignedRole: Role = 'STUDENT';

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      throw Object.assign(new Error('Email already registered'), { status: 409 });
    }

    if (matricNumber) {
      const existingMatric = await prisma.user.findUnique({ where: { matricNumber } });
      if (existingMatric) {
        throw Object.assign(new Error('Matriculation number already registered'), { status: 409 });
      }
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        fullName,
        role: assignedRole,
        matricNumber: matricNumber || null,
        staffId: null,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        matricNumber: true,
        staffId: true,
        status: true,
        createdAt: true,
      },
    });

    const token = signToken({ userId: user.id, email: user.email, role: user.role });

    return { user, token };
  }

  async registerStaff(input: { email: string; password: string; fullName: string; role: 'LECTURER' | 'TECHNOLOGIST'; staffId: string; department: string }) {
    const email = input.email.toLowerCase().trim();
    const staffId = input.staffId.trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw Object.assign(new Error('Email already registered'), { status: 409 });
    const existingStaffId = await prisma.user.findUnique({ where: { staffId } });
    if (existingStaffId) throw Object.assign(new Error('Staff ID already registered'), { status: 409 });

    const passwordHash = await hashPassword(input.password);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName: input.fullName.trim(),
        role: input.role,
        staffId,
        department: input.department.trim(),
        status: 'INACTIVE',
      },
      select: { id: true, email: true, fullName: true, role: true, staffId: true, department: true, status: true, createdAt: true },
    });
    return { user, message: 'Your verification is under review.' };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw Object.assign(new Error('Invalid email or password'), { status: 401 });
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      throw Object.assign(new Error('Invalid email or password'), { status: 401 });
    }

    if (user.status === 'INACTIVE') {
      const message = user.role === 'LECTURER' || user.role === 'TECHNOLOGIST'
        ? 'Your verification is under review.'
        : 'Your account is inactive. Contact the administrator.';
      throw Object.assign(new Error(message), { status: 403 });
    }

    const token = signToken({ userId: user.id, email: user.email, role: user.role });

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        matricNumber: user.matricNumber,
        staffId: user.staffId,
        status: user.status,
      },
      token,
    };
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        matricNumber: true,
        staffId: true,
        status: true,
        barredReason: true,
        createdAt: true,
      },
    });
    if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
    return user;
  }

  async updateProfile(userId: string, fullName: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { fullName: fullName.trim() },
      select: { id: true, email: true, fullName: true, role: true, matricNumber: true, staffId: true, status: true },
    });
  }

  async listUsers() {
    return prisma.user.findMany({
      select: { id: true, email: true, fullName: true, role: true, status: true, matricNumber: true, staffId: true, department: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Technologist / Admin can bar a user
   */
  async setAccountStatus(userId: string, status: 'ACTIVE' | 'BARRED' | 'INACTIVE', reason?: string) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        status,
        barredReason: status === 'BARRED' ? reason || 'Barred by administrator' : null,
        barredAt: status === 'BARRED' ? new Date() : null,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        status: true,
        barredReason: true,
      },
    });
  }
}

export const authService = new AuthService();

