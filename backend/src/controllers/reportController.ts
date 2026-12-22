import { Response, NextFunction } from 'express';
import { reportService } from '../services/reportService';
import { AuthRequest } from '../middleware/auth';

export async function getDashboard(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const summary = await reportService.getDashboardSummary();
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
}

export async function getBookingReport(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const report = await reportService.getBookingReport(
      req.query.from as string,
      req.query.to as string
    );
    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
}

export async function getEquipmentUtilization(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const report = await reportService.getEquipmentUtilization();
    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
}

export async function getFaultSummary(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const report = await reportService.getFaultReportSummary();
    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
}

