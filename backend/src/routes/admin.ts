import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/users', async (_req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        isReported: true,
        reportReason: true,
        createdAt: true,
        profile: { include: { preferredSport: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ users });
  } catch (err) {
    console.error('Admin get users error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/users/:id/report', async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    isReported: z.boolean(),
    reportReason: z.string().optional(),
  });
  try {
    const data = schema.parse(req.body);
    const id = String(req.params.id);
    const user = await prisma.user.update({
      where: { id },
      data: { isReported: data.isReported, reportReason: data.reportReason ?? null },
      select: { id: true, email: true, isReported: true, reportReason: true },
    });
    return res.json({ user });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('Admin report user error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

const courtSchema = z.object({
  name: z.string().min(2),
  sportId: z.string().uuid(),
  address: z.string().min(3),
  city: z.string().min(2),
  latitude: z.number(),
  longitude: z.number(),
  courtType: z.enum(['INDOOR', 'OUTDOOR']),
  pricePerHour: z.number().nonnegative().optional(),
  contactInfo: z.string().optional(),
  isSample: z.boolean().optional(),
  facilities: z.array(z.string()).optional(),
});

router.post('/courts', async (req: AuthRequest, res: Response) => {
  try {
    const data = courtSchema.parse(req.body);
    const court = await prisma.court.create({
      data: {
        name: data.name,
        sportId: data.sportId,
        address: data.address,
        city: data.city,
        latitude: data.latitude,
        longitude: data.longitude,
        courtType: data.courtType,
        pricePerHour: data.pricePerHour,
        contactInfo: data.contactInfo,
        isSample: data.isSample ?? false,
        facilities: data.facilities
          ? { create: data.facilities.map((name) => ({ name })) }
          : undefined,
      },
      include: { sport: true, facilities: true },
    });
    return res.status(201).json({ court });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('Admin create court error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/courts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const data = courtSchema.partial().parse(req.body);
    const court = await prisma.court.update({
      where: { id },
      data: {
        name: data.name,
        sportId: data.sportId,
        address: data.address,
        city: data.city,
        latitude: data.latitude,
        longitude: data.longitude,
        courtType: data.courtType,
        pricePerHour: data.pricePerHour,
        contactInfo: data.contactInfo,
        isSample: data.isSample,
      },
      include: { sport: true, facilities: true },
    });
    return res.json({ court });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('Admin update court error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/courts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    await prisma.court.update({
      where: { id },
      data: { isActive: false },
    });
    return res.json({ message: 'Court marked as unavailable' });
  } catch (err) {
    console.error('Admin delete court error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/bookings', async (_req: AuthRequest, res: Response) => {
  try {
    const bookings = await prisma.courtBooking.findMany({
      include: {
        court: { include: { sport: true } },
        user: { select: { id: true, email: true, profile: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ bookings });
  } catch (err) {
    console.error('Admin get bookings error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/matches', async (_req: AuthRequest, res: Response) => {
  try {
    const matches = await prisma.match.findMany({
      include: {
        player1: { select: { id: true, email: true, profile: true } },
        player2: { select: { id: true, email: true, profile: true } },
        sport: true,
        court: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ matches });
  } catch (err) {
    console.error('Admin get matches error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
