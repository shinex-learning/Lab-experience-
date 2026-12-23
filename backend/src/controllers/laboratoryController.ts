import { Response, NextFunction } from 'express';
import { laboratoryService } from '../services/laboratoryService';
import { AuthRequest } from '../middleware/auth';

export async function createLaboratory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const lab = await laboratoryService.create(req.body);
    res.status(201).json({ success: true, data: lab });
  } catch (err) {
    next(err);
  }
}

export async function getAllLaboratories(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const labs = await laboratoryService.getAll();
    res.json({ success: true, data: labs });
  } catch (err) {
    next(err);
  }
}

export async function getLaboratory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const lab = await laboratoryService.getById(req.params.id);
    res.json({ success: true, data: lab });
  } catch (err) {
    next(err);
  }
}

export async function deleteLaboratory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await laboratoryService.delete(req.params.id);
    res.json({ success: true, message: 'Laboratory deleted' });
  } catch (err) {
    next(err);
  }
}

export async function updateLaboratory(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const lab = await laboratoryService.update(req.params.id, req.body);
    res.json({ success: true, data: lab });
  } catch (err) {
    next(err);
  }
}

