/**
 * Equipment Service
 * Manages equipment information, location, condition, status and availability.
 * Maps to original Equipment + LaboratoryTechnologist equipment management responsibilities.
 */
import { prisma } from '../utils/prisma';
import { EquipmentStatus, EquipmentCondition } from '@prisma/client';

interface CreateEquipmentInput {
  name: string;
  description?: string;
  serialNumber: string;
  category?: string;
  laboratoryId: string;
  location: string;
  condition?: EquipmentCondition;
  purchaseDate?: string;
}

interface UpdateEquipmentInput {
  name?: string;
  description?: string;
  category?: string;
  laboratoryId?: string;
  location?: string;
  status?: EquipmentStatus;
  condition?: EquipmentCondition;
}

export class EquipmentService {
  async create(data: CreateEquipmentInput) {
    const lab = await prisma.laboratory.findUnique({ where: { id: data.laboratoryId } });
    if (!lab) throw Object.assign(new Error('Laboratory not found'), { status: 404 });

    return prisma.equipment.create({
      data: {
        name: data.name,
        description: data.description,
        serialNumber: data.serialNumber,
        category: data.category,
        laboratoryId: data.laboratoryId,
        location: data.location,
        condition: data.condition || 'GOOD',
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
      },
      include: { laboratory: true },
    });
  }

  async update(id: string, data: UpdateEquipmentInput) {
    const existing = await prisma.equipment.findUnique({ where: { id } });
    if (!existing) throw Object.assign(new Error('Equipment not found'), { status: 404 });

    return prisma.equipment.update({
      where: { id },
      data,
      include: { laboratory: true },
    });
  }

  async getAll(filters?: { laboratoryId?: string; status?: EquipmentStatus; availableOnly?: boolean }) {
    const where: any = {};
    if (filters?.laboratoryId) where.laboratoryId = filters.laboratoryId;
    if (filters?.status) where.status = filters.status;
    if (filters?.availableOnly) {
      where.status = { in: ['AVAILABLE', 'BOOKED'] };
    }

    return prisma.equipment.findMany({
      where,
      include: { laboratory: true },
      orderBy: { name: 'asc' },
    });
  }

  async getById(id: string) {
    const equipment = await prisma.equipment.findUnique({
      where: { id },
      include: {
        laboratory: true,
        faultReports: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });
    if (!equipment) throw Object.assign(new Error('Equipment not found'), { status: 404 });
    return equipment;
  }

  async getAvailability(equipmentId: string, date: string) {
    const equipment = await prisma.equipment.findUnique({ where: { id: equipmentId } });
    if (!equipment) throw Object.assign(new Error('Equipment not found'), { status: 404 });

    const isBookable = !['FAULTY', 'UNDER_MAINTENANCE', 'RETIRED', 'ISSUED'].includes(equipment.status);

    const bookings = await prisma.booking.findMany({
      where: {
        equipmentId,
        bookingDate: new Date(date),
        status: { in: ['PENDING', 'APPROVED', 'ISSUED'] },
      },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        status: true,
        user: { select: { fullName: true } },
      },
      orderBy: { startTime: 'asc' },
    });

    return {
      equipment: {
        id: equipment.id,
        name: equipment.name,
        status: equipment.status,
        condition: equipment.condition,
        isBookable,
      },
      date,
      occupiedSlots: bookings,
    };
  }

  async delete(id: string) {
    // Soft approach: mark as RETIRED instead of hard delete if bookings exist
    const bookings = await prisma.booking.count({
      where: { equipmentId: id, status: { in: ['PENDING', 'APPROVED', 'ISSUED'] } },
    });
    if (bookings > 0) {
      return prisma.equipment.update({
        where: { id },
        data: { status: 'RETIRED' },
      });
    }
    return prisma.equipment.delete({ where: { id } });
  }
}

export const equipmentService = new EquipmentService();

