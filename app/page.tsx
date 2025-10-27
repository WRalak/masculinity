

import { GetStaticProps } from 'next';
import { PrismaClient } from '@prisma/client';
import Link from 'next/link';

const prisma = new PrismaClient();

type Post = {
  id: number;
  title: string;
  slug: string;
  imageUrl: string | null;
  category: { name: string; slug: string };
};

type Props = { posts: Post[] };

export default function Home({ posts }: Props) {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="bg-black py-6">
        <h1 className="text-4xl font-bold text-center">Men's Blog</h1>
        <nav className="flex justify-center gap-4 mt-4">
          {['health-fitness', 'career-purpose', 'relationships-family', 'mindset-character', 'style-lifestyle'].map(
            (slug) => (
              <Link key={slug} href={`/category/${slug}`} className="text-tan hover:underline">
                {slug.replace('-', ' ').toUpperCase()}
              </Link>
            )
          )}
        </nav>
      </header>
      <main className="max-w-5xl mx-auto py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post) => (
          <Link key={post.id} href={`/post/${post.slug}`} className="block p-4 bg-gray-800 rounded-lg hover:bg-gray-700">
            {post.imageUrl && <img src={post.imageUrl} alt={post.title} className="w-full h-48 object-cover rounded" />}
            <h2 className="text-2xl font-semibold mt-2">{post.title}</h2>
            <p className="text-gray-400">{post.category.name}</p>
          </Link>
        ))}
      </main>
    </div>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  const posts = await prisma.post.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  });
  return { props: { posts }, revalidate: 60 };
};