import { GetStaticPaths, GetStaticProps } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type Post = {
  id: number;
  title: string;
  content: string;
  imageUrl: string | null;
  category: { name: string };
  comments: { id: number; content: string; user: { name: string } }[];
};

type Props = { post: Post };

export default function PostPage({ post }: Props) {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <main className="max-w-4xl mx-auto py-8">
        {post.imageUrl && <img src={post.imageUrl} alt={post.title} className="w-full h-64 object-cover rounded" />}
        <h1 className="text-4xl font-bold mt-4">{post.title}</h1>
        <p className="text-gray-400">{post.category.name}</p>
        <div className="prose prose-invert mt-6">{post.content}</div>
        <section className="mt-8">
          <h2 className="text-2xl font-semibold">Comments</h2>
          {post.comments.map((comment) => (
            <div key={comment.id} className="p-4 bg-gray-800 rounded mt-2">
              <p className="text-gray-400">{comment.user.name}</p>
              <p>{comment.content}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await prisma.post.findMany({ select: { slug: true } });
  const paths = posts.map((post) => ({ params: { slug: post.slug } }));
  return { paths, fallback: 'blocking' };
};

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const post = await prisma.post.findUnique({
    where: { slug: params?.slug as string },
    include: { category: true, comments: { include: { user: true } } },
  });
  if (!post) return { notFound: true };
  return { props: { post }, revalidate: 60 };
};