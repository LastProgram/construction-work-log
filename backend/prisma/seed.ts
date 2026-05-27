import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const workTypes = [
  { name: 'Монтаж опалубки', defaultUnit: 'м²' },
  { name: 'Бетонирование', defaultUnit: 'м³' },
  { name: 'Армирование', defaultUnit: 'кг' },
  { name: 'Кладка перегородок', defaultUnit: 'м²' },
  { name: 'Штукатурка', defaultUnit: 'м²' }
];

async function main() {
  for (const workType of workTypes) {
    // Keep the dictionary seed safe to run more than once.
    await prisma.workType.upsert({
      where: {
        name: workType.name
      },
      update: {
        defaultUnit: workType.defaultUnit
      },
      create: workType
    });
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
