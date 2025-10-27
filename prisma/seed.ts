import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: 'Health & Fitness', slug: 'health-fitness' },
    { name: 'Career & Purpose', slug: 'career-purpose' },
    { name: 'Relationships & Family', slug: 'relationships-family' },
    { name: 'Mindset & Character', slug: 'mindset-character' },
    { name: 'Style & Lifestyle', slug: 'style-lifestyle' },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }

  await prisma.post.create({
    data: {
      title: 'Deadlifts and Discipline',
      slug: 'deadlifts-and-discipline',
      content: 'Learn how deadlifts build both physical and mental strength...',
      authorId: 1,
      categoryId: 1,
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    },
  });
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());