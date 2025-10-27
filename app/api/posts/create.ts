import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { PrismaClient } from '@prisma/client';
import { authOptions } from '../auth/[...nextauth]';
import { uploadToCloudinary } from '../../../lib/cloudinary';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  if (req.method === 'POST') {
    const { title, content, categoryId, image } = req.body;
    try {
      const slug = title.toLowerCase().replace(/\s+/g, '-');
      let imageUrl = null;
      if (image) {
        imageUrl = await uploadToCloudinary(image);
      }

      const post = await prisma.post.create({
        data: {
          title,
          slug,
          content,
          imageUrl,
          authorId: session.user.id,
          categoryId: parseInt(categoryId),
        },
      });
      res.status(201).json(post);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create post' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}