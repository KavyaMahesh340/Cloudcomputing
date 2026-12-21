import { Router, Response } from 'express';
import { SkillLevel } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

const SKILL_ORDER: Record<SkillLevel, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
};

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { search, sportId, skillLevel, location, availability } = req.query;
    const currentUser = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      include: { profile: true },
    });

    const profiles = await prisma.playerProfile.findMany({
      where: {
        userId: { not: req.user!.userId },
        ...(sportId ? { preferredSportId: String(sportId) } : {}),
        ...(skillLevel ? { skillLevel: skillLevel as SkillLevel } : {}),
        ...(location
          ? { location: { contains: String(location), mode: 'insensitive' } }
          : {}),
        ...(availability
          ? { playingAvailability: { contains: String(availability), mode: 'insensitive' } }
          : {}),
        ...(search
          ? {
              OR: [
                { fullName: { contains: String(search), mode: 'insensitive' } },
                { location: { contains: String(search), mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        preferredSport: true,
        user: { select: { id: true, email: true } },
      },
    });

    const myProfile = currentUser?.profile;

    // Prioritize: 1. Same sport, 2. Similar skill level, 3. Nearby location, 4. Compatible availability
    const scored = profiles.map((p) => {
      let score = 0;
      if (myProfile) {
        if (p.preferredSportId === myProfile.preferredSportId) score += 40;
        const skillDiff = Math.abs(SKILL_ORDER[p.skillLevel] - SKILL_ORDER[myProfile.skillLevel]);
        if (skillDiff === 0) score += 30;
        else if (skillDiff === 1) score += 15;

        if (
          p.location.toLowerCase().includes(myProfile.location.split(',')[0].toLowerCase()) ||
          myProfile.location.toLowerCase().includes(p.location.split(',')[0].toLowerCase())
        ) {
          score += 20;
        }

        const myAvail = myProfile.playingAvailability.toLowerCase().split(/[\s,]+/);
        const theirAvail = p.playingAvailability.toLowerCase();
        if (myAvail.some((token) => token.length > 2 && theirAvail.includes(token))) {
          score += 10;
        }
      }
      return { ...p, matchScore: score };
    });

    scored.sort((a, b) => b.matchScore - a.matchScore);

    return res.json({ players: scored });
  } catch (err) {
    console.error('Get players error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
