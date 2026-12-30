import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export const dynamic = 'force-dynamic';

function computeGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 35) return 'D';
  return 'F';
}

function normalizeMarks(rawObtained: unknown, rawMax: unknown) {
  const marksObtained = Number(rawObtained);
  const maxMarks = Number(rawMax);
  if (Number.isNaN(marksObtained) || Number.isNaN(maxMarks) || maxMarks <= 0 || marksObtained < 0) {
    return null;
  }
  if (marksObtained > maxMarks) {
    return { error: 'Marks obtained cannot exceed maximum marks.' as const };
  }
  const percentage = Number(((marksObtained / maxMarks) * 100).toFixed(2));
  const grade = computeGrade(percentage);
  return { marksObtained, maxMarks, percentage, grade };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId')?.trim();
    const examName = searchParams.get('examName')?.trim();
    const subject = searchParams.get('subject')?.trim();

    const results = await prisma.examResult.findMany({
      where: {
        ...(studentId ? { studentId } : {}),
        ...(examName ? { examName } : {}),
        ...(subject ? { subject } : {}),
      },
      include: { student: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(results, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    console.error('Fetch exam results error:', error);
    return NextResponse.json(
      { message: error.message || 'Error fetching exam results' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const studentId = String(body.studentId || '').trim();
    const examName = String(body.examName || '').trim();
    const subject = String(body.subject || '').trim();
    const remarks = String(body.remarks ?? '').trim();

    if (!studentId || !examName || !subject) {
      return NextResponse.json(
        { success: false, message: 'studentId, examName, and subject are required.' },
        { status: 400 }
      );
    }

    const calc = normalizeMarks(body.marksObtained, body.maxMarks);
    if (!calc) {
      return NextResponse.json(
        { success: false, message: 'Valid marksObtained and positive maxMarks are required.' },
        { status: 400 }
      );
    }
    if ('error' in calc) {
      return NextResponse.json({ success: false, message: calc.error }, { status: 400 });
    }

    const existing = await prisma.examResult.findFirst({
      where: {
        studentId,
        examName,
        subject,
      },
    });

    const saved = existing
      ? await prisma.examResult.update({
          where: { id: existing.id },
          data: {
            marksObtained: calc.marksObtained,
            maxMarks: calc.maxMarks,
            percentage: body.percentage !== undefined ? Number(body.percentage) : calc.percentage,
            grade: String(body.grade || calc.grade).trim(),
            remarks,
          },
          include: { student: true },
        })
      : await prisma.examResult.create({
          data: {
            studentId,
            examName,
            subject,
            marksObtained: calc.marksObtained,
            maxMarks: calc.maxMarks,
            percentage: body.percentage !== undefined ? Number(body.percentage) : calc.percentage,
            grade: String(body.grade || calc.grade).trim(),
            remarks,
          },
          include: { student: true },
        });

    return NextResponse.json({ success: true, result: saved }, { status: existing ? 200 : 201 });
  } catch (error: any) {
    console.error('Create/save exam result error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error saving exam result' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const id = String(body.id || '').trim();

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Exam result id is required for update.' },
        { status: 400 }
      );
    }

    const current = await prisma.examResult.findUnique({ where: { id } });
    if (!current) {
      return NextResponse.json(
        { success: false, message: 'Exam result record not found.' },
        { status: 404 }
      );
    }

    const nextObtained =
      body.marksObtained !== undefined ? body.marksObtained : current.marksObtained;
    const nextMax = body.maxMarks !== undefined ? body.maxMarks : current.maxMarks;

    const calc = normalizeMarks(nextObtained, nextMax);
    if (!calc) {
      return NextResponse.json(
        { success: false, message: 'Valid marksObtained and positive maxMarks are required.' },
        { status: 400 }
      );
    }
    if ('error' in calc) {
      return NextResponse.json({ success: false, message: calc.error }, { status: 400 });
    }

    const updated = await prisma.examResult.update({
      where: { id },
      data: {
        ...(body.examName ? { examName: String(body.examName).trim() } : {}),
        ...(body.subject ? { subject: String(body.subject).trim() } : {}),
        marksObtained: calc.marksObtained,
        maxMarks: calc.maxMarks,
        percentage: body.percentage !== undefined ? Number(body.percentage) : calc.percentage,
        grade: String(body.grade || calc.grade).trim(),
        remarks: body.remarks !== undefined ? String(body.remarks).trim() : current.remarks,
      },
      include: { student: true },
    });

    return NextResponse.json({ success: true, result: updated });
  } catch (error: any) {
    console.error('Update exam result error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error updating exam result' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = String(searchParams.get('id') || '').trim();

    if (!id) {
      try {
        const body = await request.json();
        id = String(body?.id || '').trim();
      } catch {
        // ignore empty body
      }
    }

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Exam result id is required for deletion.' },
        { status: 400 }
      );
    }

    const existing = await prisma.examResult.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'Exam result record not found.' },
        { status: 404 }
      );
    }

    await prisma.examResult.delete({ where: { id } });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error: any) {
    console.error('Delete exam result error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error deleting exam result' },
      { status: 500 }
    );
  }
}