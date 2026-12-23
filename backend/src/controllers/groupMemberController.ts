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
  } catch {
    return false;
  }
}

export async function listGroupMembers(_req: Request, res: Response) {
  const members = await prisma.groupMember.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
  res.json({ success: true, data: members });
}

export async function unlockGroupManager(req: Request, res: Response) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = attempts.get(ip);
  if (record && record.resetAt > now && record.count >= 5) {
    return res.status(429).json({ success: false, message: 'Too many attempts. Try again in 15 minutes.' });
  }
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

export async function addGroupMember(req: Request, res: Response) {
  if (!managerAuthorized(req)) return res.status(401).json({ success: false, message: 'Manager access required.' });
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  if (!name || name.length > 120) return res.status(400).json({ success: false, message: 'Enter a name between 1 and 120 characters.' });
  const member = await prisma.groupMember.create({ data: { name } });
  res.status(201).json({ success: true, data: member });
}

export async function updateGroupMember(req: Request, res: Response) {
  if (!managerAuthorized(req)) return res.status(401).json({ success: false, message: 'Manager access required.' });
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  if (!name || name.length > 120) return res.status(400).json({ success: false, message: 'Enter a name between 1 and 120 characters.' });
  const member = await prisma.groupMember.update({ where: { id: req.params.id }, data: { name } });
  res.json({ success: true, data: member });
}

export async function deleteGroupMember(req: Request, res: Response) {
  if (!managerAuthorized(req)) return res.status(401).json({ success: false, message: 'Manager access required.' });
  await prisma.groupMember.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Member removed.' });
}
