import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const events = await prisma.event.findMany({
      orderBy: { date: 'asc' },
    });
    return NextResponse.json(events);
  } catch (error: any) {
    console.error('Fetch events error:', error);
    return NextResponse.json(
      { message: error.message || 'Error fetching events' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.title || !data.date) {
      return NextResponse.json(
        { success: false, message: 'Event title and date are required' },
        { status: 400 }
      );
    }

    const event = await prisma.event.create({
      data: {
        title: data.title.trim(),
        date: data.date,
        category: data.category || 'General',
        description: data.description?.trim() || '',
      },
    });

    return NextResponse.json({ success: true, event });
  } catch (error: any) {
    console.error('Create event error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error creating event' },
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

    await prisma.event.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete event error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error deleting event' },
      { status: 500 }
    );
  }
}