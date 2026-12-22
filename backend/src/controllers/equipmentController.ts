import { Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { equipmentService } from '../services/equipmentService';
import { AuthRequest } from '../middleware/auth';

export const createEquipmentValidators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('serialNumber').trim().notEmpty().withMessage('Serial number is required'),
  body('laboratoryId').notEmpty().withMessage('Laboratory is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
];

export async function createEquipment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const equipment = await equipmentService.create(req.body);
    res.status(201).json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
}

export async function updateEquipment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const equipment = await equipmentService.update(req.params.id, req.body);
    res.json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
}

export async function getAllEquipment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const filters = {
      laboratoryId: req.query.laboratoryId as string | undefined,
      status: req.query.status as any,
      availableOnly: req.query.availableOnly === 'true',
    };
    const equipment = await equipmentService.getAll(filters);
    res.json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
}

export async function getEquipment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const equipment = await equipmentService.getById(req.params.id);
    res.json({ success: true, data: equipment });
  } catch (err) {
    next(err);
  }
}

export async function getAvailability(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ success: false, message: 'Date is required' });
    const result = await equipmentService.getAvailability(req.params.id, date as string);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function deleteEquipment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await equipmentService.delete(req.params.id);
    res.json({ success: true, message: 'Equipment removed / retired' });
  } catch (err) {
    next(err);
  }
}

