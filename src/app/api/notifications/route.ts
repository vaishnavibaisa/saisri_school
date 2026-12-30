import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');

    const whereClause =
      role === 'student'
        ? { target: { in: ['All Users', 'Students Only'] } }
        : role === 'teacher'
        ? { target: { in: ['All Users', 'Teachers Only'] } }
        : undefined;

    const notifications = await prisma.notification.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(notifications);
  } catch (error: any) {
    console.error('Fetch notifications error:', error);
    return NextResponse.json(
      { message: error.message || 'Error fetching notifications' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.message || !data.message.trim()) {
      return NextResponse.json(
        { success: false, message: 'Announcement message is required' },
        { status: 400 }
      );
    }

    const notification = await prisma.notification.create({
      data: {
        message: data.message.trim(),
        target: data.target || 'All Users',
      },
    });

    return NextResponse.json({ success: true, notification });
  } catch (error: any) {
    console.error('Create notification error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error sending notification' },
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

    await prisma.notification.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete notification error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error deleting notification' },
      { status: 500 }
    );
  }
}