import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { readdir } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const dbPhotos = await prisma.galleryPhoto.findMany({
  orderBy: { id: 'desc' },
});
    

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'gallery');
    let diskFiles: string[] = [];
    try {
      diskFiles = await readdir(uploadDir);
    } catch {
      diskFiles = [];
    }

    const trackedUrls = new Set(dbPhotos.map((p) => p.imageUrl));
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

    const folderOnlyPhotos = diskFiles
      .filter((file) => {
        const ext = path.extname(file).toLowerCase();
        const url = `/uploads/gallery/${file}`;
        return imageExtensions.includes(ext) && !trackedUrls.has(url);
      })
      .map((file) => {
        const cleanName = path
          .parse(file)
          .name.replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

        return {
          id: `disk-${file}`,
          title: cleanName,
          eventGroup: 'Campus Gallery',
          year: '2026',
          category: 'Campus',
          imageUrl: `/uploads/gallery/${file}`,
        };
      });

    return NextResponse.json([...dbPhotos, ...folderOnlyPhotos], {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: any) {
    console.error('Fetch gallery error:', error);
    return NextResponse.json(
      { message: error.message || 'Error fetching gallery photos' },
      { status: 500 }
    );
  }
}