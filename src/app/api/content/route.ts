import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const contents = await prisma.websiteContent.findMany();
    return NextResponse.json(contents);
  } catch (error) {
    return NextResponse.json({ message: 'Error fetching content' }, { status: 500 });
  }
}