import { Router, Response } from 'express';
import { z } from 'zod';
import { MatchRequestStatus, MatchStatus, NotificationType } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// --- Match Requests ---
router.get('/requests', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const [sent, received] = await Promise.all([
      prisma.matchRequest.findMany({
        where: { senderId: userId },
        include: { receiver: { select: { id: true, email: true, profile: { include: { preferredSport: true } } } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.matchRequest.findMany({
        where: { receiverId: userId },
        include: { sender: { select: { id: true, email: true, profile: { include: { preferredSport: true } } } } },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return res.json({ sent, received });
  } catch (err) {
    console.error('Get match requests error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/requests', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    receiverId: z.string().uuid(),
    proposedDate: z.string().optional(),
    proposedTime: z.string().optional(),
    message: z.string().optional(),
  });
  try {
    const data = schema.parse(req.body);
    const senderId = req.user!.userId;
    if (senderId === data.receiverId) {
      return res.status(400).json({ error: 'Cannot send a match request to yourself' });
    }

    const senderProfile = await prisma.playerProfile.findUnique({ where: { userId: senderId } });
    const request = await prisma.matchRequest.create({
      data: {
        senderId,
        receiverId: data.receiverId,
        proposedDate: data.proposedDate,
        proposedTime: data.proposedTime,
        message: data.message,
      },
    });

    await prisma.notification.create({
      data: {
        userId: data.receiverId,
        type: NotificationType.MATCH_REQUEST,
        title: 'New Match Request',
        message: `${senderProfile?.fullName || 'A player'} sent you a match request.`,
      },
    });

    return res.status(201).json({ request });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('Create match request error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/requests/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    status: z.enum(['ACCEPTED', 'REJECTED', 'CANCELLED']),
  });
  try {
    const { status } = schema.parse(req.body);
    const id = String(req.params.id);
    const userId = req.user!.userId;

    const existing = await prisma.matchRequest.findUnique({
      where: { id },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });
    if (!existing) return res.status(404).json({ error: 'Match request not found' });

    if (status === 'CANCELLED' && existing.senderId !== userId) {
      return res.status(403).json({ error: 'Only the sender can cancel a request' });
    }
    if ((status === 'ACCEPTED' || status === 'REJECTED') && existing.receiverId !== userId) {
      return res.status(403).json({ error: 'Only the receiver can accept or reject a request' });
    }

    const updated = await prisma.matchRequest.update({
      where: { id },
      data: { status: status as MatchRequestStatus },
    });

    if (status === 'ACCEPTED' || status === 'REJECTED') {
      await prisma.notification.create({
        data: {
          userId: existing.senderId,
          type: status === 'ACCEPTED' ? NotificationType.MATCH_ACCEPTED : NotificationType.MATCH_REJECTED,
          title: `Match Request ${status === 'ACCEPTED' ? 'Accepted' : 'Rejected'}`,
          message: `${existing.receiver.profile?.fullName || 'A player'} ${status.toLowerCase()} your match request.`,
        },
      });
    }

    return res.json({ request: updated });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('Update match request error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// --- Matches ---
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const matches = await prisma.match.findMany({
      where: {
        OR: [{ player1Id: userId }, { player2Id: userId }],
      },
      include: {
        player1: { select: { id: true, profile: true } },
        player2: { select: { id: true, profile: true } },
        sport: true,
        court: true,
      },
      orderBy: { matchDate: 'asc' },
    });
    return res.json({ matches });
  } catch (err) {
    console.error('Get matches error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    opponentId: z.string().uuid(),
    sportId: z.string().uuid(),
    courtId: z.string().uuid().optional(),
    matchDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    matchTime: z.string().min(3),
    notes: z.string().optional(),
  });
  try {
    const data = schema.parse(req.body);
    const userId = req.user!.userId;

    const match = await prisma.match.create({
      data: {
        player1Id: userId,
        player2Id: data.opponentId,
        sportId: data.sportId,
        courtId: data.courtId,
        matchDate: data.matchDate,
        matchTime: data.matchTime,
        notes: data.notes,
      },
      include: {
        player1: { select: { id: true, profile: true } },
        player2: { select: { id: true, profile: true } },
        sport: true,
        court: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: data.opponentId,
        type: NotificationType.UPCOMING_MATCH,
        title: 'New Match Scheduled',
        message: `A match has been scheduled for ${data.matchDate} at ${data.matchTime}.`,
      },
    });

    return res.status(201).json({ match });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('Create match error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/:id/status', authenticate, async (req: AuthRequest, res: Response) => {
  const schema = z.object({ status: z.enum(['UPCOMING', 'COMPLETED', 'CANCELLED']) });
  try {
    const { status } = schema.parse(req.body);
    const id = String(req.params.id);
    const userId = req.user!.userId;

    const existing = await prisma.match.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Match not found' });
    if (existing.player1Id !== userId && existing.player2Id !== userId) {
      return res.status(403).json({ error: 'Not authorized to update this match' });
    }

    const match = await prisma.match.update({
      where: { id },
      data: { status: status as MatchStatus },
    });
    return res.json({ match });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('Update match status error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
