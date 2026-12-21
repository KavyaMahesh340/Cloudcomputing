import { PrismaClient, Role, SkillLevel, CourtType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding CourtMate database...');

  // 1. Sports
  const tennis = await prisma.sport.upsert({
    where: { name: 'Tennis' },
    update: {},
    create: {
      name: 'Tennis',
      description: 'Lawn tennis singles and doubles on hard, clay, or grass courts.',
    },
  });

  const tableTennis = await prisma.sport.upsert({
    where: { name: 'Table Tennis' },
    update: {},
    create: {
      name: 'Table Tennis',
      description: 'Indoor table tennis singles and doubles.',
    },
  });

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 2. Admin User
  await prisma.user.upsert({
    where: { email: 'admin@courtmate.app' },
    update: {},
    create: {
      email: 'admin@courtmate.app',
      passwordHash,
      role: Role.ADMIN,
      profile: {
        create: {
          fullName: 'CourtMate Admin',
          age: 30,
          location: 'San Francisco, CA',
          latitude: 37.7749,
          longitude: -122.4194,
          preferredSportId: tennis.id,
          skillLevel: SkillLevel.ADVANCED,
          playingAvailability: 'Weekends',
          preferredPlayingTime: '09:00 - 11:00',
          bio: 'Platform administrator.',
        },
      },
    },
  });

  // 3. Sample Players
  const samplePlayers = [
    {
      email: 'alex@courtmate.app',
      fullName: 'Alex Rivera',
      age: 26,
      location: 'San Francisco, CA',
      latitude: 37.7799,
      longitude: -122.4149,
      preferredSportId: tennis.id,
      skillLevel: SkillLevel.INTERMEDIATE,
      playingAvailability: 'Weekdays Evenings, Weekends',
      preferredPlayingTime: '18:00 - 20:00',
      bio: 'Looking for consistent rally partners for evening tennis.',
    },
    {
      email: 'priya@courtmate.app',
      fullName: 'Priya Sharma',
      age: 24,
      location: 'San Francisco, CA',
      latitude: 37.7699,
      longitude: -122.4294,
      preferredSportId: tableTennis.id,
      skillLevel: SkillLevel.ADVANCED,
      playingAvailability: 'Weekends, Tuesday/Thursday',
      preferredPlayingTime: '19:00 - 21:00',
      bio: 'Competitive table tennis player, love fast-paced matches.',
    },
    {
      email: 'marcus@courtmate.app',
      fullName: 'Marcus Chen',
      age: 29,
      location: 'Oakland, CA',
      latitude: 37.8044,
      longitude: -122.2712,
      preferredSportId: tennis.id,
      skillLevel: SkillLevel.BEGINNER,
      playingAvailability: 'Weekends',
      preferredPlayingTime: '08:00 - 10:00',
      bio: 'Recently started tennis, looking for friendly practice sessions.',
    },
    {
      email: 'elena@courtmate.app',
      fullName: 'Elena Rostova',
      age: 27,
      location: 'San Jose, CA',
      latitude: 37.3382,
      longitude: -121.8863,
      preferredSportId: tableTennis.id,
      skillLevel: SkillLevel.INTERMEDIATE,
      playingAvailability: 'Weekdays Evenings',
      preferredPlayingTime: '17:30 - 19:30',
      bio: 'Table tennis enthusiast looking for after-work games.',
    },
  ];

  for (const p of samplePlayers) {
    await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: {
        email: p.email,
        passwordHash,
        role: Role.USER,
        profile: {
          create: {
            fullName: p.fullName,
            age: p.age,
            location: p.location,
            latitude: p.latitude,
            longitude: p.longitude,
            preferredSportId: p.preferredSportId,
            skillLevel: p.skillLevel,
            playingAvailability: p.playingAvailability,
            preferredPlayingTime: p.preferredPlayingTime,
            bio: p.bio,
          },
        },
      },
    });
  }

  // 4. Sample Courts (clearly marked isSample: true)
  const existingCourts = await prisma.court.count();
  if (existingCourts === 0) {
    const sampleCourts = [
      {
        name: 'Golden Gate Park Tennis Center (Sample)',
        sportId: tennis.id,
        address: '100 Bowling Green Dr, San Francisco, CA',
        city: 'San Francisco',
        latitude: 37.7689,
        longitude: -122.4586,
        courtType: CourtType.OUTDOOR,
        pricePerHour: 25,
        contactInfo: '+1 (415) 555-0101',
        isSample: true,
        facilities: ['Floodlights', 'Locker Rooms', 'Parking', 'Pro Shop'],
      },
      {
        name: 'Bay Area Table Tennis Club (Sample)',
        sportId: tableTennis.id,
        address: '450 Mission St, San Francisco, CA',
        city: 'San Francisco',
        latitude: 37.7897,
        longitude: -122.3972,
        courtType: CourtType.INDOOR,
        pricePerHour: 18,
        contactInfo: '+1 (415) 555-0142',
        isSample: true,
        facilities: ['Air Conditioning', 'Equipment Rental', 'Water Station'],
      },
      {
        name: 'Oakland Hills Racquet Club (Sample)',
        sportId: tennis.id,
        address: '7200 Skyline Blvd, Oakland, CA',
        city: 'Oakland',
        latitude: 37.8272,
        longitude: -122.2108,
        courtType: CourtType.OUTDOOR,
        pricePerHour: 30,
        contactInfo: '+1 (510) 555-0199',
        isSample: true,
        facilities: ['Clay & Hard Courts', 'Parking', 'Cafe'],
      },
      {
        name: 'Silicon Valley Ping Pong Arena (Sample)',
        sportId: tableTennis.id,
        address: '210 N 1st St, San Jose, CA',
        city: 'San Jose',
        latitude: 37.3394,
        longitude: -121.8949,
        courtType: CourtType.INDOOR,
        pricePerHour: 15,
        contactInfo: '+1 (408) 555-0177',
        isSample: true,
        facilities: ['ITTF Tables', 'Robot Trainer', 'Locker Rooms'],
      },
    ];

    for (const c of sampleCourts) {
      await prisma.court.create({
        data: {
          name: c.name,
          sportId: c.sportId,
          address: c.address,
          city: c.city,
          latitude: c.latitude,
          longitude: c.longitude,
          courtType: c.courtType,
          pricePerHour: c.pricePerHour,
          contactInfo: c.contactInfo,
          isSample: c.isSample,
          facilities: {
            create: c.facilities.map((name) => ({ name })),
          },
          availability: {
            create: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
              dayOfWeek,
              startTime: '06:00',
              endTime: '22:00',
            })),
          },
        },
      });
    }
  }

  console.log('Database seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
