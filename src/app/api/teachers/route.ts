import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export const dynamic = 'force-dynamic';

function normalizeClassList(input: unknown): string[] {
  if (Array.isArray(input)) {
    return Array.from(
      new Set(
        input
          .map((item) => String(item || '').trim().replace(/^class\s*/i, ''))
          .filter(Boolean)
      )
    );
  }
  if (typeof input === 'string') {
    return Array.from(
      new Set(
        input
          .split(',')
          .map((item) => item.trim().replace(/^class\s*/i, ''))
          .filter(Boolean)
      )
    );
  }
  return [];
}

export async function GET() {
  try {
    const teachers = await prisma.teacher.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(teachers, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    console.error('Fetch teachers error:', error);
    return NextResponse.json(
      { message: error.message || 'Error fetching teachers' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const assignedClasses = normalizeClassList(body.assignedClasses);

    if (body.id) {
      const updated = await prisma.teacher.update({
        where: { id: String(body.id) },
        data: {
          ...(body.employeeId ? { employeeId: String(body.employeeId).trim() } : {}),
          ...(body.name ? { name: String(body.name).trim() } : {}),
          ...(body.subject ? { subject: String(body.subject).trim() } : {}),
          ...(body.email ? { email: String(body.email).trim().toLowerCase() } : {}),
          ...(body.phone ? { phone: String(body.phone).trim() } : {}),
          assignedClasses,
        },
      });
      return NextResponse.json({ success: true, teacher: updated });
    }

    const created = await prisma.teacher.create({
      data: {
        employeeId: String(body.employeeId || '').trim(),
        name: String(body.name || '').trim(),
        subject: String(body.subject || '').trim(),
        email: String(body.email || '').trim().toLowerCase(),
        phone: String(body.phone || '').trim(),
        assignedClasses,
      },
    });

    return NextResponse.json({ success: true, teacher: created }, { status: 201 });
  } catch (error: any) {
    console.error('Save teacher error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error saving teacher' },
      { status: 500 }
    );
  }
}