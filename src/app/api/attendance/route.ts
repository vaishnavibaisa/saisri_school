import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const className = searchParams.get('className');
    const section = searchParams.get('section');

    const records = await prisma.attendance.findMany({
      where: {
        ...(date ? { date } : {}),
        ...(className || section
          ? {
              student: {
                ...(className ? { class: className } : {}),
                ...(section ? { section } : {}),
              },
            }
          : {}),
      },
      include: { student: true },
      orderBy: [{ date: 'desc' }, { updatedAt: 'desc' }],
    });

    return NextResponse.json(records, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    console.error('Fetch attendance error:', error);
    return NextResponse.json(
      { message: error.message || 'Error fetching attendance records' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const date = String(data.date || '').trim();
    const markedBy = String(data.markedBy || 'Teacher').trim();
    const entries = Array.isArray(data.entries) ? data.entries : [];

    if (!date || entries.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Date and at least one student attendance entry are required' },
        { status: 400 }
      );
    }

    const validStatuses = ['Present', 'Absent', 'Late'];

    const saved = await prisma.$transaction(
      entries.map((entry: any) => {
        const status = validStatuses.includes(entry.status) ? entry.status : 'Present';
        return prisma.attendance.upsert({
          where: {
            studentId_date: {
              studentId: entry.studentId,
              date,
            },
          },
          update: { status, markedBy },
          create: {
            studentId: entry.studentId,
            date,
            status,
            markedBy,
          },
        });
      })
    );

    return NextResponse.json({ success: true, count: saved.length });
  } catch (error: any) {
    console.error('Save attendance error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error saving attendance' },
      { status: 500 }
    );
  }
}