require('dotenv').config();
const prisma = require('../src/utils/lib/prisma');

async function seed() {
  const db = new URL(process.env.DATABASE_URL);
  if (db.hostname !== '127.0.0.1' || db.pathname !== '/p5_jobility') {
    throw new Error('This seed only supports the local p5_jobility database.');
  }
  await prisma.$transaction(async (tx) => {
    if (await tx.job.count()) return;
    const company = await tx.company.create({ data: { name: 'Studio Demo', logo: '/vite.svg' } });
    const category = await tx.jobCategory.create({ data: { name: 'Technology' } });
    const access = ['Color Blindness', 'Partial Blindness', 'Full Blindness', 'Dyslexia',
      'Hearing Loss', 'Deafness', 'Physical Impairment'];
    await tx.disability.createMany({ data: access.map((name, i) => ({ id: i + 1, name })), skipDuplicates: true });
    await tx.job.createMany({
      data: [
        { title: 'Frontend Developer', system: 'Remote', type: 'Fulltime', salary: 9500000, disabilityId: 6,
          description: 'Build accessible web interfaces. The team uses written briefs and captioned video.' },
        { title: 'QA Analyst', system: 'Hybrid', type: 'Contract', salary: 8500000, disabilityId: 7,
          description: 'Test web applications using keyboard navigation. The studio has step-free access.' },
      ].map((job) => ({
        ...job, location: 'Sorong', companyId: company.id, jobcategoryId: category.id, datePosted: new Date(),
      })),
    });
  });
}

seed().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
