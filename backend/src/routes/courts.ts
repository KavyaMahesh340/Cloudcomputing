import { Router, Response } from 'express';
import { CourtType, BookingStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

const DEFAULT_SLOTS = [
  '06:00-07:00',
  '07:00-08:00',
  '08:00-09:00',
  '09:00-10:00',
  '10:00-11:00',
  '16:00-17:00',
  '17:00-18:00',
  '18:00-19:00',
  '19:00-20:00',
  '20:00-21:00',
  '21:00-22:00',
];

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { search, sportId, courtType, city } = req.query;

    const courts = await prisma.court.findMany({
      where: {
        isActive: true,
        ...(sportId ? { sportId: String(sportId) } : {}),
        ...(courtType ? { courtType: courtType as CourtType } : {}),
        ...(city ? { city: { contains: String(city), mode: 'insensitive' } } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: String(search), mode: 'insensitive' } },
                { address: { contains: String(search), mode: 'insensitive' } },
                { city: { contains: String(search), mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        sport: true,
        facilities: true,
      },
      orderBy: { name: 'asc' },
    });

    return res.json({ courts });
  } catch (err) {
    console.error('Get courts error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id/slots', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const date = String(req.query.date || '');
    if (!date) {
      return res.status(400).json({ error: 'Query parameter date (YYYY-MM-DD) is required' });
    }

    const court = await prisma.court.findUnique({ where: { id } });
    if (!court || !court.isActive) {
      return res.status(404).json({ error: 'Court not found' });
    }

    const booked = await prisma.courtBooking.findMany({
      where: {
        courtId: id,
        bookingDate: date,
        status: { not: BookingStatus.CANCELLED },
      },
      select: { timeSlot: true },
    });

    const bookedSet = new Set(booked.map((b) => b.timeSlot));
    const slots = DEFAULT_SLOTS.map((slot) => ({
      timeSlot: slot,
      available: !bookedSet.has(slot),
    }));

    return res.json({ courtId: id, date, slots });
  } catch (err) {
    console.error('Get court slots error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
