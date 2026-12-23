import { prisma } from '../utils/prisma';

export class LaboratoryService {
  async create(data: { name: string; code: string; building?: string; floor?: string; capacity?: number; description?: string }) {
    return prisma.laboratory.create({ data });
  }

  async getAll() {
    return prisma.laboratory.findMany({
      include: {
        _count: { select: { equipment: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getById(id: string) {
    const lab = await prisma.laboratory.findUnique({
      where: { id },
      include: {
        equipment: {
          orderBy: { name: 'asc' },
        },
      },
    });
    if (!lab) throw Object.assign(new Error('Laboratory not found'), { status: 404 });
    return lab;
  }

  async delete(id: string) {
    const lab = await prisma.laboratory.findUnique({ where: { id }, include: { _count: { select: { equipment: true } } } });
    if (!lab) throw Object.assign(new Error('Laboratory not found'), { status: 404 });
    if (lab._count.equipment > 0) {
      throw Object.assign(new Error(`Cannot delete this laboratory because ${lab._count.equipment} equipment record(s) are still assigned to it. Delete those equipment records first.`), { status: 409 });
    }
    return prisma.laboratory.delete({ where: { id } });
  }

  async update(id: string, data: Partial<{ name: string; code: string; building: string; floor: string; capacity: number; description: string }>) {
    return prisma.laboratory.update({ where: { id }, data });
  }
}

export const laboratoryService = new LaboratoryService();

