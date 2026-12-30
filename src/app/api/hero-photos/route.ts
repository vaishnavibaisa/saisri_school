import { NextResponse } from 'next/server';
import { readdir } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const heroDir = path.join(process.cwd(), 'public', 'hero');
    let files: string[] = [];

    try {
      files = await readdir(heroDir);
    } catch {
      files = [];
    }

    const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

    const heroImages = files
      .filter((file) => imageExtensions.includes(path.extname(file).toLowerCase()))
      .map((file) => `/hero/${file}`);

    return NextResponse.json(heroImages, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: any) {
    console.error('Hero photos error:', error);
    return NextResponse.json([], { status: 200 });
  }
}