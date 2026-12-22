/**
 * Booking Service + BookingController responsibilities
 * Coordinates booking requests and validates users, equipment,
 * availability and booking conflicts (original Java design).
 */
import { prisma } from '../utils/prisma';
import { BookingStatus, EquipmentStatus, EquipmentCondition } from '@prisma/client';

interface CreateBookingInput {
  userId: string;
  equipmentId: string;
  purpose: string;
  bookingDate: string; // ISO date
  startTime: string;
  endTime: string;
}

export class BookingService {
  /**
   * Validate and create a new booking request (PENDING)
   * Implements the core validation logic of the original BookingController.
   */
  async createBooking(input: CreateBookingInput) {
    const { userId, equipmentId, purpose, bookingDate, startTime, endTime } = input;

    // 1. Check user exists and is not barred
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
    if (user.status === 'BARRED') {
      throw Object.assign(new Error('Your account is barred from making bookings'), { status: 403 });
    }
    if (user.status !== 'ACTIVE') {
      throw Object.assign(new Error('Account is not active'), { status: 403 });
    }
    if (!['STUDENT', 'LECTURER'].includes(user.role)) {
      throw Object.assign(new Error('Only students and lecturers can request bookings'), { status: 403 });
    }

    // 2. Check equipment exists and is available
    const equipment = await prisma.equipment.findUnique({ where: { id: equipmentId } });
    if (!equipment) throw Object.assign(new Error('Equipment not found'), { status: 404 });
    if (equipment.status === 'FAULTY' || equipment.status === 'UNDER_MAINTENANCE' || equipment.status === 'RETIRED') {
      throw Object.assign(new Error('This equipment is not available for booking'), { status: 400 });
    }
    if (equipment.status === 'ISSUED') {
      throw Object.assign(new Error('This equipment is currently issued and cannot be booked'), { status: 400 });
    }

    // 3. Basic time validation
    if (startTime >= endTime) {
      throw Object.assign(new Error('End time must be after start time'), { status: 400 });
    }

    const bookingDateObj = new Date(`${bookingDate.slice(0, 10)}T00:00:00.000Z`);
    if (Number.isNaN(bookingDateObj.getTime())) {
      throw Object.assign(new Error('Invalid booking date'), { status: 400 });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDateObj < today) {
      throw Object.assign(new Error('Cannot book equipment for a past date'), { status: 400 });
    }

    // 4. Conflict detection – overlapping bookings for the same equipment on the same date
    try {
      return await prisma.$transaction(async (tx) => {
        const conflicting = await tx.booking.findFirst({
          where: {
            equipmentId,
            bookingDate: bookingDateObj,
            status: { in: ['PENDING', 'APPROVED', 'ISSUED'] },
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
        });
        if (conflicting) throw Object.assign(new Error('This equipment is already booked for the selected time slot'), { status: 409 });
        return tx.booking.create({
          data: { userId, equipmentId, purpose, bookingDate: bookingDateObj, startTime, endTime, status: 'PENDING' },
          include: {
            equipment: { include: { laboratory: true } },
            user: { select: { id: true, fullName: true, email: true, role: true, matricNumber: true } },
          },
        });
      }, { isolationLevel: 'Serializable' });
    } catch (error: any) {
      if (error.code === 'P2034') throw Object.assign(new Error('A booking was submitted at the same time. Please retry.'), { status: 409 });
      throw error;
    }
  }

  async getUserBookings(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      include: {
        equipment: { include: { laboratory: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllBookings(status?: BookingStatus) {
    return prisma.booking.findMany({
      where: status ? { status } : undefined,
      include: {
        equipment: { include: { laboratory: true } },
        user: { select: { id: true, fullName: true, email: true, role: true, matricNumber: true, staffId: true } },
        approvedBy: { select: { id: true, fullName: true } },
        issuedBy: { select: { id: true, fullName: true } },
        returnedBy: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBookingById(id: string) {
    return prisma.booking.findUnique({
      where: { id },
      include: {
        equipment: { include: { laboratory: true } },
        user: { select: { id: true, fullName: true, email: true, role: true, matricNumber: true, staffId: true } },
        approvedBy: { select: { id: true, fullName: true } },
        issuedBy: { select: { id: true, fullName: true } },
        returnedBy: { select: { id: true, fullName: true } },
      },
    });
  }

  async getBookingForUser(id: string, userId: string) {
    const booking = await this.getBookingById(id);
    if (booking && booking.userId !== userId) throw Object.assign(new Error('Booking not found'), { status: 404 });
    return booking;
  }

  /**
   * Technologist approves a PENDING booking
   */
  async approveBooking(bookingId: string, technologistId: string) {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw Object.assign(new Error('Booking not found'), { status: 404 });
    if (booking.status !== 'PENDING') {
      throw Object.assign(new Error('Only pending bookings can be approved'), { status: 400 });
    }

    return prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'APPROVED',
        approvedById: technologistId,
      },
      include: {
        equipment: true,
        user: { select: { fullName: true, email: true } },
      },
    });
  }

  /**
   * Technologist rejects a PENDING booking
   */
  async rejectBooking(bookingId: string, technologistId: string, reason: string) {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw Object.assign(new Error('Booking not found'), { status: 404 });
    if (booking.status !== 'PENDING') {
      throw Object.assign(new Error('Only pending bookings can be rejected'), { status: 400 });
    }

    return prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'REJECTED',
        approvedById: technologistId,
        rejectionReason: reason,
      },
    });
  }

  /**
   * Issue approved equipment
   */
  async issueBooking(bookingId: string, technologistId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { equipment: true },
    });
    if (!booking) throw Object.assign(new Error('Booking not found'), { status: 404 });
    if (booking.status !== 'APPROVED') {
      throw Object.assign(new Error('Only approved bookings can be issued'), { status: 400 });
    }

    // Update booking + mark equipment as ISSUED
    const [updated] = await prisma.$transaction([
      prisma.booking.update({
        where: { id: bookingId },
        data: {
          status: 'ISSUED',
          issuedById: technologistId,
          issuedAt: new Date(),
        },
      }),
      prisma.equipment.update({
        where: { id: booking.equipmentId },
        data: { status: 'ISSUED' },
      }),
    ]);

    return updated;
  }

  /**
   * Record return of equipment and condition check
   */
  async returnBooking(
    bookingId: string,
    technologistId: string,
    returnCondition: EquipmentCondition,
    notes?: string
  ) {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw Object.assign(new Error('Booking not found'), { status: 404 });
    if (booking.status !== 'ISSUED') {
      throw Object.assign(new Error('Only issued bookings can be returned'), { status: 400 });
    }

    const equipmentStatus =
      returnCondition === 'DAMAGED' || returnCondition === 'POOR'
        ? 'FAULTY'
        : 'AVAILABLE';

    const [updated] = await prisma.$transaction([
      prisma.booking.update({
        where: { id: bookingId },
        data: {
          status: 'RETURNED',
          returnedById: technologistId,
          returnedAt: new Date(),
          returnCondition,
          notes,
        },
      }),
      prisma.equipment.update({
        where: { id: booking.equipmentId },
        data: {
          status: equipmentStatus as EquipmentStatus,
          condition: returnCondition,
        },
      }),
    ]);

    return updated;
  }

  /**
   * User cancels their own booking (only PENDING or APPROVED)
   */
  async cancelBooking(bookingId: string, userId: string) {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw Object.assign(new Error('Booking not found'), { status: 404 });
    if (booking.userId !== userId) {
      throw Object.assign(new Error('You can only cancel your own bookings'), { status: 403 });
    }
    if (!['PENDING', 'APPROVED'].includes(booking.status)) {
      throw Object.assign(new Error('Only pending or approved bookings can be cancelled'), { status: 400 });
    }

    return prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
    });
  }
}

export const bookingService = new BookingService();

