import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const className = searchParams.get('className');
    const section = searchParams.get('section');

    const slots = await prisma.timetableSlot.findMany({
      where: {
        ...(className ? { className } : {}),
        ...(section ? { section } : {}),
      },
      orderBy: [{ dayOfWeek: 'asc' }, { period: 'asc' }],
    });

    return NextResponse.json(slots);
  } catch (error: any) {
    console.error('Fetch timetable error:', error);
    return NextResponse.json(
      { message: error.message || 'Error fetching timetable' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const className = String(data.className || '').trim();
    const section = String(data.section || '').trim();
    const dayOfWeek = String(data.dayOfWeek || '').trim();
    const period = String(data.period || '').trim();
    const subject = String(data.subject || '').trim();
    const teacherName = String(data.teacherName || '').trim();

    if (!className || !section || !dayOfWeek || !period || !subject || !teacherName) {
      return NextResponse.json(
        { success: false, message: 'All timetable fields (Class, Section, Day, Period, Subject, Teacher) are required' },
        { status: 400 }
      );
    }

    const slot = await prisma.timetableSlot.upsert({
      where: {
        className_section_dayOfWeek_period: {
          className,
          section,
          dayOfWeek,
          period,
        },
      },
      update: { subject, teacherName },
      create: {
        className,
        section,
        dayOfWeek,
        period,
        subject,
        teacherName,
      },
    });

    return NextResponse.json({ success: true, slot });
  } catch (error: any) {
    console.error('Save timetable error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error saving timetable slot' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ message: 'ID required' }, { status: 400 });
    }

    await prisma.timetableSlot.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete timetable error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error deleting timetable slot' },
      { status: 500 }
    );
  }
}