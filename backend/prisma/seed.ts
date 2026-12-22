import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = process.env.SEED_DEMO_PASSWORD;
  if (!password || password.length < 10) {
    throw new Error('Set SEED_DEMO_PASSWORD (at least 10 characters) to create demo accounts.');
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo seed is disabled in production. Create production accounts through an approved admin workflow.');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const users = [
    { email: 'student@labexperience.edu', fullName: 'Ada Student', role: 'STUDENT' as const, matricNumber: '2024001001' },
    { email: 'lecturer@labexperience.edu', fullName: 'Dr. Bola Lecturer', role: 'LECTURER' as const, staffId: 'STAFF-001' },
    { email: 'tech@labexperience.edu', fullName: 'Chioma Technologist', role: 'TECHNOLOGIST' as const, staffId: 'TECH-001' },
    { email: 'admin@labexperience.edu', fullName: 'System Administrator', role: 'ADMIN' as const, staffId: 'ADMIN-001' },
  ];
  for (const user of users) {
    await prisma.user.upsert({ where: { email: user.email }, update: {}, create: { ...user, passwordHash } });
  }

  const lab1 = await prisma.laboratory.upsert({ where: { code: 'CS-LAB-01' }, update: {}, create: {
    name: 'Computer Science Laboratory', code: 'CS-LAB-01', building: 'Science Complex', floor: '2nd Floor', capacity: 40,
    description: 'Main computing laboratory for programming and networking practicals',
  } });
  const lab2 = await prisma.laboratory.upsert({ where: { code: 'EE-LAB-01' }, update: {}, create: {
    name: 'Electronics Laboratory', code: 'EE-LAB-01', building: 'Engineering Block', floor: '1st Floor', capacity: 30,
    description: 'Electronics and circuit design laboratory',
  } });
  const items = [
    ['Dell OptiPlex Desktop', 'CS-PC-001', 'Computer', lab1.id, 'Row 1, Seat 1'],
    ['Dell OptiPlex Desktop', 'CS-PC-002', 'Computer', lab1.id, 'Row 1, Seat 2'],
    ['Cisco Switch 24-Port', 'CS-SW-001', 'Networking', lab1.id, 'Network Cabinet A'],
    ['Oscilloscope Digital', 'EE-OSC-001', 'Test Equipment', lab2.id, 'Bench 3'],
    ['Function Generator', 'EE-FG-001', 'Test Equipment', lab2.id, 'Bench 3'],
    ['Multimeter Fluke', 'EE-MM-001', 'Test Equipment', lab2.id, 'Tool Cabinet'],
    ['Soldering Station', 'EE-SS-001', 'Tools', lab2.id, 'Bench 5'],
    ['Raspberry Pi 4 Kit', 'CS-RPI-001', 'Embedded', lab1.id, 'Storage Shelf B'],
  ] as const;
  for (const [name, serialNumber, category, laboratoryId, location] of items) {
    await prisma.equipment.upsert({ where: { serialNumber }, update: {}, create: { name, serialNumber, category, laboratoryId, location } });
  }
  console.log('Demo users, laboratories and equipment are ready.');
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => prisma.$disconnect());

