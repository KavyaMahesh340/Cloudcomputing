import { Router, Response } from 'express';
import { z } from 'zod';
import { BookingStatus, NotificationType, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

const createBookingSchema = z.object({
  courtId: z.string().uuid(),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  timeSlot: z.string().min(3),
  notes: z.string().optional(),
});

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const bookings = await prisma.courtBooking.findMany({
      where: { userId: req.user!.userId },
      include: {
        court: { include: { sport: true } },
      },
      orderBy: [{ bookingDate: 'desc' }, { createdAt: 'desc' }],
    });
    return res.json({ bookings });
  } catch (err) {
    console.error('Get bookings error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const data = createBookingSchema.parse(req.body);
    const userId = req.user!.userId;

    // Serializable transaction to prevent concurrent double-booking
    const booking = await prisma.$transaction(
      async (tx) => {
        const court = await tx.court.findUnique({ where: { id: data.courtId } });
        if (!court || !court.isActive) {
          throw new Error('COURT_NOT_FOUND');
        }

        const existing = await tx.courtBooking.findFirst({
          where: {
            courtId: data.courtId,
            bookingDate: data.bookingDate,
            timeSlot: data.timeSlot,
            status: { not: BookingStatus.CANCELLED },
          },
        });

        if (existing) {
          throw new Error('SLOT_ALREADY_BOOKED');
        }

        const created = await tx.courtBooking.create({
          data: {
            courtId: data.courtId,
            userId,
            bookingDate: data.bookingDate,
            timeSlot: data.timeSlot,
            status: BookingStatus.CONFIRMED,
            isDemo: true,
            notes: data.notes,
          },
          include: {
            court: { include: { sport: true } },
          },
        });

        await tx.notification.create({
          data: {
            userId,
            type: NotificationType.BOOKING_CONFIRMED,
            title: 'Demo Court Booking Confirmed',
            message: `Your simulated booking at ${court.name} on ${data.bookingDate} (${data.timeSlot}) is confirmed.`,
          },
        });

        return created;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return res.status(201).json({ booking });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    if (err instanceof Error) {
      if (err.message === 'COURT_NOT_FOUND') {
        return res.status(404).json({ error: 'Court not found or inactive' });
      }
      if (err.message === 'SLOT_ALREADY_BOOKED') {
        return res.status(409).json({ error: 'This court and time slot is already booked' });
      }
    }
    console.error('Create booking error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/:id/cancel', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.courtBooking.findUnique({
      where: { id },
      include: { court: true },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    if (existing.userId !== req.user!.userId) {
      return res.status(403).json({ error: 'You can only cancel your own bookings' });
    }
    if (existing.status === BookingStatus.CANCELLED) {
      return res.status(400).json({ error: 'Booking is already cancelled' });
    }

    const booking = await prisma.courtBooking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: { court: { include: { sport: true } } },
    });

    await prisma.notification.create({
      data: {
        userId: req.user!.userId,
        type: NotificationType.BOOKING_CANCELLED,
        title: 'Booking Cancelled',
        message: `Your demo booking at ${existing.court.name} on ${existing.bookingDate} (${existing.timeSlot}) was cancelled.`,
      },
    });

    return res.json({ booking });
  } catch (err) {
    console.error('Cancel booking error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
