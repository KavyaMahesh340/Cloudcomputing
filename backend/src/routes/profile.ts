import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/sports', async (_req, res: Response) => {
  try {
    const sports = await prisma.sport.findMany({ orderBy: { name: 'asc' } });
    return res.json({ sports });
  } catch (err) {
    console.error('Get sports error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
  age: z.number().int().min(10).max(100).optional(),
  location: z.string().min(2).optional(),
  preferredSportId: z.string().uuid().optional(),
  skillLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  playingAvailability: z.string().min(2).optional(),
  preferredPlayingTime: z.string().min(2).optional(),
  bio: z.string().optional(),
});

router.put('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const data = updateProfileSchema.parse(req.body);
    const profile = await prisma.playerProfile.update({
      where: { userId: req.user!.userId },
      data: {
        ...data,
        avatarUrl: data.avatarUrl === '' ? null : data.avatarUrl,
      },
      include: { preferredSport: true },
    });
    return res.json({ profile });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('Update profile error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
