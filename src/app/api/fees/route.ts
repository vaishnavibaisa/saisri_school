import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const [structures, payments] = await Promise.all([
      prisma.feeStructure.findMany({ orderBy: { className: 'asc' } }),
      prisma.feePayment.findMany({
        include: { student: true },
        orderBy: { paidAt: 'desc' },
      }),
    ]);

    return NextResponse.json({ structures, payments });
  } catch (error: any) {
    console.error('Fetch fees error:', error);
    return NextResponse.json(
      { message: error.message || 'Error fetching fee records' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();

    // 1. Save or update class fee structure (Tuition + Bus Fee)
    if (data.type === 'structure') {
      const tuitionFee = Number(data.tuitionFee) || 0;
      const busFee = Number(data.busFee) || 0;
      const totalAnnual = tuitionFee + busFee;

      if (!data.className || !data.className.trim()) {
        return NextResponse.json(
          { success: false, message: 'Class name is required' },
          { status: 400 }
        );
      }

      const structure = await prisma.feeStructure.upsert({
        where: { className: data.className.trim() },
        update: { tuitionFee, busFee, totalAnnual },
        create: {
          className: data.className.trim(),
          tuitionFee,
          busFee,
          totalAnnual,
        },
      });

      return NextResponse.json({ success: true, structure });
    }

    // 2. Record student fee payment & generate receipt
    if (data.type === 'payment') {
      const amountPaid = Number(data.amountPaid);

      if (!data.studentId || !amountPaid || amountPaid <= 0) {
        return NextResponse.json(
          { success: false, message: 'Valid student and payment amount are required' },
          { status: 400 }
        );
      }

      const receiptNo = `SMS-RCP-${Date.now().toString().slice(-6)}`;

      const payment = await prisma.feePayment.create({
        data: {
          receiptNo,
          studentId: data.studentId,
          amountPaid,
          paymentMode: data.paymentMode || 'UPI',
          term: data.term || 'Term 1',
          remarks: data.remarks?.trim() || '',
        },
        include: { student: true },
      });

      return NextResponse.json({ success: true, payment });
    }

    return NextResponse.json({ success: false, message: 'Invalid request type' }, { status: 400 });
  } catch (error: any) {
    console.error('Create fee record error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error saving fee record' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (!id) {
      return NextResponse.json({ message: 'ID required' }, { status: 400 });
    }

    if (type === 'structure') {
      await prisma.feeStructure.delete({ where: { id } });
    } else {
      await prisma.feePayment.delete({ where: { id } });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete fee record error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error deleting record' },
      { status: 500 }
    );
  }
}