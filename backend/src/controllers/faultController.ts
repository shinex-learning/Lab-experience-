import { Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { faultService } from '../services/faultService';
import { AuthRequest } from '../middleware/auth';

export const reportFaultValidators = [
  body('equipmentId').notEmpty().withMessage('Equipment is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('severity').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).withMessage('Invalid severity'),
];

export async function reportFault(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const fault = await faultService.reportFault({
      ...req.body,
      reportedById: req.user!.userId,
    });
    res.status(201).json({ success: true, data: fault });
  } catch (err) {
    next(err);
  }
}

export async function getFaults(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const faults = await faultService.getAll({
      status: req.query.status as any,
      equipmentId: req.query.equipmentId as string,
    });
    res.json({ success: true, data: faults });
  } catch (err) {
    next(err);
  }
}

export async function getMyFaults(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const faults = await faultService.getAll({ reportedById: req.user!.userId });
    res.json({ success: true, data: faults });
  } catch (err) { next(err); }
}

export async function updateFaultStatus(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { status, resolutionNotes } = req.body;
    if (!['REPORTED', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid fault status' });
    }
    const fault = await faultService.updateStatus(req.params.id, {
      status,
      resolutionNotes,
      resolvedById: req.user!.userId,
    });
    res.json({ success: true, data: fault });
  } catch (err) {
    next(err);
  }
}

