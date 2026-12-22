import { Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { bookingService } from '../services/bookingService';
import { AuthRequest } from '../middleware/auth';

export const createBookingValidators = [
  body('equipmentId').notEmpty().withMessage('Equipment is required'),
  body('purpose').trim().notEmpty().withMessage('Purpose is required'),
  body('bookingDate').isISO8601().withMessage('Valid booking date is required'),
  body('startTime').matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Start time must be HH:MM'),
  body('endTime').matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('End time must be HH:MM'),
];

export async function createBooking(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const booking = await bookingService.createBooking({
      userId: req.user!.userId,
      ...req.body,
    });
    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
}

export async function getMyBookings(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const bookings = await bookingService.getUserBookings(req.user!.userId);
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
}

export async function getAllBookings(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const status = req.query.status as any;
    const bookings = await bookingService.getAllBookings(status);
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
}

export async function getBooking(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const booking = req.user!.role === 'ADMIN' || req.user!.role === 'TECHNOLOGIST'
      ? await bookingService.getBookingById(req.params.id)
      : await bookingService.getBookingForUser(req.params.id, req.user!.userId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
}

export async function approveBooking(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const booking = await bookingService.approveBooking(req.params.id, req.user!.userId);
    res.json({ success: true, data: booking, message: 'Booking approved' });
  } catch (err) {
    next(err);
  }
}

export async function rejectBooking(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ success: false, message: 'Rejection reason is required' });
    const booking = await bookingService.rejectBooking(req.params.id, req.user!.userId, reason);
    res.json({ success: true, data: booking, message: 'Booking rejected' });
  } catch (err) {
    next(err);
  }
}

export async function issueBooking(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const booking = await bookingService.issueBooking(req.params.id, req.user!.userId);
    res.json({ success: true, data: booking, message: 'Equipment issued' });
  } catch (err) {
    next(err);
  }
}

export async function returnBooking(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { returnCondition, notes } = req.body;
    if (!['EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'DAMAGED'].includes(returnCondition)) {
      return res.status(400).json({ success: false, message: 'Return condition is required' });
    }
    const booking = await bookingService.returnBooking(
      req.params.id,
      req.user!.userId,
      returnCondition,
      notes
    );
    res.json({ success: true, data: booking, message: 'Equipment returned' });
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const booking = await bookingService.cancelBooking(req.params.id, req.user!.userId);
    res.json({ success: true, data: booking, message: 'Booking cancelled' });
  } catch (err) {
    next(err);
  }
}

