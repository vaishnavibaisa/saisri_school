import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const students = await prisma.student.findMany({
      include: {
        feePayments: true,
        examResults: true,
        attendances: true,
      },
      orderBy: { admissionNo: 'asc' },
    });
    return NextResponse.json(students, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    console.error('Fetch students error:', error);
    return NextResponse.json(
      { message: error.message || 'Error fetching students' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const admissionNo = String(body.admissionNo || '').trim();
    const firstName = String(body.firstName || '').trim();
    const lastName = String(body.lastName || '').trim();
    const studentClass = String(body.class || '').trim();
    const section = String(body.section || '').trim();
    const parentPhone = String(body.parentPhone || '').trim();

    if (!admissionNo || !firstName || !lastName || !studentClass || !section || !parentPhone) {
      return NextResponse.json(
        { success: false, message: 'All student fields are required.' },
        { status: 400 }
      );
    }

    const createdStudent = await prisma.student.create({
      data: {
        admissionNo,
        firstName,
        lastName,
        class: studentClass,
        section,
        parentPhone,
      },
    });

    const fullName = `${firstName} ${lastName}`.trim();
    const normalizedAdmSlug = admissionNo.toLowerCase().replace(/[^a-z0-9]/g, '');
    const defaultEmail = String(
      body.loginEmail || `adm${normalizedAdmSlug}@srisai.edu`
    )
      .trim()
      .toLowerCase();
    const defaultPassword = String(body.password || `sms@${admissionNo}`).trim();

    const existingByEmail = await prisma.user.findUnique({
      where: { email: defaultEmail },
    });

    const loginUser = existingByEmail
      ? await prisma.user.update({
          where: { id: existingByEmail.id },
          data: {
            username: fullName,
            role: 'STUDENT',
            isActive: true,
          },
        })
      : await prisma.user.create({
          data: {
            email: defaultEmail,
            username: fullName,
            passwordHash: defaultPassword,
            role: 'STUDENT',
            isActive: true,
          },
        });

    return NextResponse.json(
      {
        success: true,
        student: createdStudent,
        credentials: {
          email: loginUser.email,
          username: loginUser.username,
          admissionNo,
          password: existingByEmail ? '(existing password)' : defaultPassword,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Register student error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to register student' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = String(searchParams.get('id') || '').trim();

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Student ID is required' },
        { status: 400 }
      );
    }

    const existing = await prisma.student.findUnique({ where: { id } });
    if (existing) {
      const normalizedAdmSlug = existing.admissionNo.toLowerCase().replace(/[^a-z0-9]/g, '');
      const fullName = `${existing.firstName} ${existing.lastName}`.trim();
      await prisma.user.deleteMany({
        where: {
          role: 'STUDENT',
          OR: [
            { email: `adm${normalizedAdmSlug}@srisai.edu` },
            { username: fullName },
          ],
        },
      });
    }

    await prisma.student.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete student error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete student' },
      { status: 500 }
    );
  }
}