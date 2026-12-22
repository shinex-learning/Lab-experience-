/**
 * Report Service – generates summaries from actual application records.
 * Does not invent data.
 */
import { prisma } from '../utils/prisma';

export class ReportService {
  async getDashboardSummary() {
    const [
      totalEquipment,
      availableEquipment,
      pendingBookings,
      activeBookings,
      openFaults,
      totalUsers,
      bookingsByStatus,
    ] = await Promise.all([
      prisma.equipment.count(),
      prisma.equipment.count({ where: { status: 'AVAILABLE' } }),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.booking.count({ where: { status: { in: ['APPROVED', 'ISSUED'] } } }),
      prisma.faultReport.count({ where: { status: { in: ['REPORTED', 'UNDER_REVIEW', 'IN_PROGRESS'] } } }),
      prisma.user.count(),
      prisma.booking.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
    ]);

    return {
      totalEquipment,
      availableEquipment,
      pendingBookings,
      activeBookings,
      openFaults,
      totalUsers,
      bookingsByStatus: bookingsByStatus.map((b) => ({
        status: b.status,
        count: b._count.status,
      })),
    };
  }

  async getBookingReport(from?: string, to?: string) {
    const where: any = {};
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        equipment: { select: { name: true, serialNumber: true } },
        user: { select: { fullName: true, role: true, matricNumber: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      total: bookings.length,
      records: bookings,
    };
  }

  async getEquipmentUtilization() {
    const equipment = await prisma.equipment.findMany({
      include: {
        _count: {
          select: {
            bookings: true,
            faultReports: true,
          },
        },
        laboratory: { select: { name: true } },
      },
      orderBy: { name: 'asc' },
    });

    return equipment.map((e) => ({
      id: e.id,
      name: e.name,
      serialNumber: e.serialNumber,
      laboratory: e.laboratory.name,
      status: e.status,
      condition: e.condition,
      totalBookings: e._count.bookings,
      totalFaults: e._count.faultReports,
    }));
  }

  async getFaultReportSummary() {
    const faults = await prisma.faultReport.findMany({
      include: {
        equipment: { select: { name: true, serialNumber: true } },
        reportedBy: { select: { fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const bySeverity = await prisma.faultReport.groupBy({
      by: ['severity'],
      _count: { severity: true },
    });

    return {
      total: faults.length,
      bySeverity: bySeverity.map((s) => ({ severity: s.severity, count: s._count.severity })),
      records: faults,
    };
  }
}

export const reportService = new ReportService();

