/**
 * FaultReport Service
 * Records equipment faults, descriptions, severity and status.
 */
import { prisma } from '../utils/prisma';
import { FaultSeverity, FaultStatus } from '@prisma/client';

export class FaultService {
  async reportFault(data: {
    equipmentId: string;
    reportedById: string;
    description: string;
    severity?: FaultSeverity;
  }) {
    const equipment = await prisma.equipment.findUnique({ where: { id: data.equipmentId } });
    if (!equipment) throw Object.assign(new Error('Equipment not found'), { status: 404 });

    // Optionally mark equipment as FAULTY if severity is high/critical
    const severity = data.severity || 'MEDIUM';
    if (['HIGH', 'CRITICAL'].includes(severity)) {
      await prisma.equipment.update({
        where: { id: data.equipmentId },
        data: { status: 'FAULTY' },
      });
    }

    return prisma.faultReport.create({
      data: {
        equipmentId: data.equipmentId,
        reportedById: data.reportedById,
        description: data.description,
        severity,
      },
      include: {
        equipment: { select: { id: true, name: true, serialNumber: true } },
        reportedBy: { select: { id: true, fullName: true } },
      },
    });
  }

  async getAll(filters?: { status?: FaultStatus; equipmentId?: string; reportedById?: string }) {
    return prisma.faultReport.findMany({
      where: {
        status: filters?.status,
        equipmentId: filters?.equipmentId,
        reportedById: filters?.reportedById,
      },
      include: {
        equipment: { select: { id: true, name: true, serialNumber: true, laboratory: true } },
        reportedBy: { select: { id: true, fullName: true } },
        resolvedBy: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(
    id: string,
    data: { status: FaultStatus; resolutionNotes?: string; resolvedById?: string }
  ) {
    const updateData: any = { status: data.status };
    if (data.resolutionNotes) updateData.resolutionNotes = data.resolutionNotes;
    if (data.status === 'RESOLVED' || data.status === 'CLOSED') {
      updateData.resolvedAt = new Date();
      if (data.resolvedById) updateData.resolvedById = data.resolvedById;
    }

    return prisma.faultReport.update({
      where: { id },
      data: updateData,
      include: {
        equipment: true,
        reportedBy: { select: { fullName: true } },
        resolvedBy: { select: { fullName: true } },
      },
    });
  }
}

export const faultService = new FaultService();

