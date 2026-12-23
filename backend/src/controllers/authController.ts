import { Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { authService } from '../services/authService';
import { AuthRequest } from '../middleware/auth';

export const registerValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 10 }).withMessage('Password must be at least 10 characters'),
  body('fullName').trim().isLength({ min: 1, max: 120 }).withMessage('Full name must be 1 to 120 characters'),
  body('matricNumber').trim().notEmpty().withMessage('Matriculation number is required'),
  body('role').optional().equals('STUDENT').withMessage('Public registration is limited to students'),
];

export const staffRegisterValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 10 }).withMessage('Password must be at least 10 characters'),
  body('fullName').trim().isLength({ min: 1, max: 120 }).withMessage('Full name must be 1 to 120 characters'),
  body('role').isIn(['LECTURER', 'TECHNOLOGIST']).withMessage('Select Lecturer or Technologist'),
  body('staffId').trim().notEmpty().withMessage('Staff ID is required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
];

export async function registerStaff(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const result = await authService.registerStaff(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
}

export const loginValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export async function register(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const result = await authService.register(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function login(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const profile = await authService.getProfile(req.user!.userId);
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const fullName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : '';
    if (!fullName || fullName.length > 120) return res.status(400).json({ success: false, message: 'Name must be 1 to 120 characters' });
    const profile = await authService.updateProfile(req.user!.userId, fullName);
    res.json({ success: true, data: profile });
  } catch (err) { next(err); }
}

export async function listUsers(_req: AuthRequest, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await authService.listUsers() }); }
  catch (err) { next(err); }
}

export async function setAccountStatus(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { userId } = req.params;
    const { status, reason } = req.body;
    if (!['ACTIVE', 'BARRED', 'INACTIVE'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const result = await authService.setAccountStatus(userId, status, reason);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

