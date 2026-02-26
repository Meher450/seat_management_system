import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/* ------------------------------------------------------------------ */
/*  50 employee names (5 per squad × 10 squads)                       */
/* ------------------------------------------------------------------ */
const NAMES = [
  // Batch 1 – Squad 1
  'Alice Johnson', 'Bob Smith', 'Charlie Brown', 'Diana Prince', 'Eve Davis',
  // Batch 1 – Squad 2
  'Frank Wilson', 'Grace Lee', 'Henry Chen', 'Ivy Martinez', 'Jack Taylor',
  // Batch 1 – Squad 3
  'Karen White', 'Leo Harris', 'Mia Clark', 'Noah Lewis', 'Olivia Hall',
  // Batch 1 – Squad 4
  'Paul Allen', 'Quinn Adams', 'Rachel Young', 'Sam King', 'Tina Wright',
  // Batch 1 – Squad 5
  'Uma Scott', 'Victor Green', 'Wendy Baker', 'Xavier Hill', 'Yara Nelson',
  // Batch 2 – Squad 1
  'Zane Carter', 'Amy Mitchell', 'Brian Perez', 'Cathy Roberts', 'David Turner',
  // Batch 2 – Squad 2
  'Emily Phillips', 'Fred Campbell', 'Gina Parker', 'Hugo Evans', 'Irene Edwards',
  // Batch 2 – Squad 3
  'James Collins', 'Kelly Stewart', 'Liam Sanchez', 'Maya Morris', 'Nathan Rogers',
  // Batch 2 – Squad 4
  'Ora Reed', 'Pete Cook', 'Rita Morgan', 'Steve Bell', 'Tara Murphy',
  // Batch 2 – Squad 5
  'Ulysses Bailey', 'Vera Rivera', 'Will Cooper', 'Xena Richardson', 'Yuri Cox',
];

async function main() {
  console.log('Seeding database …');

  // Clean in dependency order
  await prisma.booking.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.squad.deleteMany();
  await prisma.batch.deleteMany();
  await prisma.seat.deleteMany();

  /* ---------- Batches ---------- */
  await prisma.batch.createMany({
    data: [
      { id: 'B1', name: 'Batch 1' },
      { id: 'B2', name: 'Batch 2' },
    ],
  });

  /* ---------- Squads (5 per batch = 10 total) ---------- */
  const squadData: { id: string; name: string; batchId: string }[] = [];
  for (let i = 1; i <= 5; i++) {
    squadData.push({ id: `B1-S${i}`, name: `Batch 1 – Squad ${i}`, batchId: 'B1' });
  }
  for (let i = 1; i <= 5; i++) {
    squadData.push({ id: `B2-S${i}`, name: `Batch 2 – Squad ${i}`, batchId: 'B2' });
  }
  await prisma.squad.createMany({ data: squadData });

  /* ---------- Employees (5 per squad = 50 total) ---------- */
  let idx = 0;
  for (const squad of squadData) {
    for (let j = 0; j < 5; j++) {
      const num = String(idx + 1).padStart(3, '0');
      await prisma.employee.create({
        data: {
          id: `EMP${num}`,
          name: NAMES[idx],
          squadId: squad.id,
          batchId: squad.batchId,
          role: idx === 0 ? 'ADMIN' : 'EMPLOYEE', // EMP001 = admin
        },
      });
      idx++;
    }
  }

  /* ---------- Seats (1-40 ASSIGNED, 41-50 BUFFER) ---------- */
  const seatData = Array.from({ length: 50 }, (_, i) => ({
    seatNumber: i + 1,
    type: i < 40 ? 'ASSIGNED' : 'BUFFER',
  }));
  await prisma.seat.createMany({ data: seatData });

  console.log('');
  console.log('Seed complete!');
  console.log('──────────────────────────────────────');
  console.log('  Admin login   : EMP001  (Alice Johnson – Batch 1)');
  console.log('  Batch 1 users : EMP001 – EMP025');
  console.log('  Batch 2 users : EMP026 – EMP050');
  console.log('  Seats 1-40    : ASSIGNED');
  console.log('  Seats 41-50   : BUFFER');
  console.log('──────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
