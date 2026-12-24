import { Request, Response } from 'express';
import { timingSafeEqual } from 'crypto';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/prisma';

const attempts = new Map<string, { count: number; resetAt: number }>();
const secret = process.env.JWT_SECRET;
if (!secret) throw new Error('JWT_SECRET is required');

function managerAuthorized(req: Request): boolean {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return false;
  try {
    const payload = jwt.verify(header.slice(7), secret!) as jwt.JwtPayload;
    return payload.scope === 'group-members-manager';
  } catch { return false; }
}

export async function listGroupMembers(_req: Request, res: Response) {
  const members = await prisma.groupMember.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
  res.json({ success: true, data: members });
}

export async function unlockGroupManager(req: Request, res: Response) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = attempts.get(ip);
  if (record && record.resetAt > now && record.count >= 5) return res.status(429).json({ success: false, message: 'Too many attempts. Try again in 15 minutes.' });
  if (!record || record.resetAt <= now) attempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  else record.count += 1;

  const configuredPassword = process.env.GROUP_MEMBERS_PASSWORD;
  if (!configuredPassword) return res.status(503).json({ success: false, message: 'Group manager password has not been configured on the server.' });
  const supplied = typeof req.body.password === 'string' ? req.body.password : '';
  const a = Buffer.from(supplied);
  const b = Buffer.from(configuredPassword);
  const valid = a.length === b.length && timingSafeEqual(a, b);
  if (!valid) return res.status(401).json({ success: false, message: 'Incorrect password.' });

  attempts.delete(ip);
  const token = jwt.sign({ scope: 'group-members-manager' }, secret!, { expiresIn: '2h' });
  res.json({ success: true, token, expiresIn: '2h' });
}

function memberFields(body: any) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const matricNumber = typeof body.matricNumber === 'string' ? body.matricNumber.trim() : '';
  if (!name || name.length > 120) return { error: 'Enter a full name between 1 and 120 characters.' };
  if (!matricNumber || matricNumber.length > 40) return { error: 'Enter a matriculation number between 1 and 40 characters.' };
  return { name, matricNumber };
}

export async function addGroupMember(req: Request, res: Response) {
  if (!managerAuthorized(req)) return res.status(401).json({ success: false, message: 'Manager access required.' });
  const fields = memberFields(req.body);
  if ('error' in fields) return res.status(400).json({ success: false, message: fields.error });
  const duplicate = await prisma.groupMember.findFirst({ where: { matricNumber: fields.matricNumber } });
  if (duplicate) return res.status(409).json({ success: false, message: 'That matriculation number has already been added.' });
  const lastMember = await prisma.groupMember.findFirst({ orderBy: [{ sortOrder: 'desc' }, { createdAt: 'desc' }] });
  const member = await prisma.groupMember.create({ data: { ...fields, sortOrder: (lastMember?.sortOrder ?? -1) + 1 } });
  res.status(201).json({ success: true, data: member });
}

export async function updateGroupMember(req: Request, res: Response) {
  if (!managerAuthorized(req)) return res.status(401).json({ success: false, message: 'Manager access required.' });
  const fields = memberFields(req.body);
  if ('error' in fields) return res.status(400).json({ success: false, message: fields.error });
  const duplicate = await prisma.groupMember.findFirst({ where: { matricNumber: fields.matricNumber, NOT: { id: req.params.id } } });
  if (duplicate) return res.status(409).json({ success: false, message: 'That matriculation number is already assigned to another member.' });
  const member = await prisma.groupMember.update({ where: { id: req.params.id }, data: fields });
  res.json({ success: true, data: member });
}

export async function deleteGroupMember(req: Request, res: Response) {
  if (!managerAuthorized(req)) return res.status(401).json({ success: false, message: 'Manager access required.' });
  await prisma.groupMember.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Member removed.' });
}
