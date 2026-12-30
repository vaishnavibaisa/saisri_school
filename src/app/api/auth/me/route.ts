import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export const dynamic = 'force-dynamic';

interface SessionPayload {
  userId?: string;
  email?: string;
  role?: string;
  admissionNo?: string | null;
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const rawSession = cookieStore.get('sms_session')?.value;

    if (!rawSession) {
      return NextResponse.json(
        { authenticated: false, message: 'No active session cookie found' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    let parsed: SessionPayload | null = null;
    try {
      parsed = JSON.parse(rawSession) as SessionPayload;
    } catch {
      return NextResponse.json(
        { authenticated: false, message: 'Invalid session cookie format' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (!parsed || typeof parsed !== 'object') {
      return NextResponse.json(
        { authenticated: false, message: 'Malformed session payload' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const session = parsed;
    const role = String(session.role || '').toUpperCase();
    const sessionEmail = String(session.email || '').trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: session.userId ? { id: session.userId } : { email: sessionEmail },
    });

    if (!user) {
      return NextResponse.json(
        { authenticated: false, message: 'User record not found' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (role === 'ADMIN' || role === 'ADMIN_1' || role === 'ADMIN_2' || role === 'ADMIN_4') {
      return NextResponse.json(
        {
          authenticated: true,
          user: {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role,
          },
        },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (role === 'TEACHER') {
      const teachers = await prisma.teacher.findMany();
      const userEmailLower = String(user.email || '').trim().toLowerCase();
      const userNameLower = String(user.username || '').trim().toLowerCase();
      const emailPrefix = userEmailLower.split('@')[0];

      const exactEmailMatch =
        teachers.find((t) => t.email.trim().toLowerCase() === userEmailLower) ?? null;

      const exactEmpIdMatch =
        !exactEmailMatch && emailPrefix
          ? teachers.find((t) => t.employeeId.trim().toLowerCase() === emailPrefix) ?? null
          : null;

      const fullNameMatch =
        !exactEmailMatch && !exactEmpIdMatch && userNameLower
          ? teachers.find((t) => t.name.trim().toLowerCase() === userNameLower) ?? null
          : null;

      const uniqueFirstNameMatch =
        !exactEmailMatch && !exactEmpIdMatch && !fullNameMatch && userNameLower
          ? (() => {
              const firstMatches = teachers.filter((t) => {
                const nameWords = t.name.trim().toLowerCase().split(/\s+/);
                return nameWords.includes(userNameLower);
              });
              return firstMatches.length === 1 ? firstMatches[0] : null;
            })()
          : null;

      const matchedTeacher =
        exactEmailMatch ?? exactEmpIdMatch ?? fullNameMatch ?? uniqueFirstNameMatch ?? null;

      return NextResponse.json(
        {
          authenticated: true,
          user: {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role,
          },
          teacher: matchedTeacher,
        },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (role !== 'STUDENT') {
      return NextResponse.json(
        { authenticated: false, message: 'Unauthorized role for this dashboard' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const allStudents = await prisma.student.findMany({
      include: {
        feePayments: true,
        examResults: true,
        attendances: true,
      },
    });

    const userAdm = String((user as any).admissionNo || session.admissionNo || '')
      .trim()
      .toLowerCase();
    const emailPrefix = String(user.email || '').split('@')[0].trim().toLowerCase();
    const usernameVal = String(user.username || '').trim().toLowerCase();
    const stripLeadingZeros = (val: string) => val.replace(/^0+/, '') || val;
    const prefixDigits = /^student(\d+)$/i.exec(emailPrefix)?.[1] ?? '';

    const findStudent = (predicate: (st: (typeof allStudents)[number]) => boolean) =>
      allStudents.find(predicate) ?? null;

    const matchedStudent =
      (userAdm
        ? findStudent(
            (st) =>
              st.admissionNo.trim().toLowerCase() === userAdm ||
              stripLeadingZeros(st.admissionNo.trim().toLowerCase()) ===
                stripLeadingZeros(userAdm)
          )
        : null) ||
      findStudent((st) => st.id === user.id) ||
      (emailPrefix
        ? findStudent((st) => st.admissionNo.trim().toLowerCase() === emailPrefix)
        : null) ||
      (usernameVal
        ? findStudent((st) => {
            const fullSpace = `${st.firstName} ${st.lastName}`.trim().toLowerCase();
            const fullCompact = `${st.firstName}${st.lastName}`.trim().toLowerCase();
            return fullSpace === usernameVal || fullCompact === usernameVal;
          })
        : null) ||
      (emailPrefix
        ? findStudent((st) => {
            const fullDot = `${st.firstName}.${st.lastName}`.trim().toLowerCase();
            const fullSpace = `${st.firstName} ${st.lastName}`.trim().toLowerCase();
            const fullCompact = `${st.firstName}${st.lastName}`.trim().toLowerCase();
            return (
              fullDot === emailPrefix || fullSpace === emailPrefix || fullCompact === emailPrefix
            );
          })
        : null) ||
      (() => {
        const candidateName = usernameVal || emailPrefix;
        if (!candidateName) return null;
        const matches = allStudents.filter((st) => {
          const first = st.firstName.trim().toLowerCase();
          const firstWord = first.split(/\s+/)[0] || '';
          return first === candidateName || firstWord === candidateName;
        });
        return matches.length === 1 ? matches[0] : null;
      })() ||
      (prefixDigits
        ? findStudent(
            (st) =>
              stripLeadingZeros(st.admissionNo.trim().toLowerCase()) ===
              stripLeadingZeros(prefixDigits)
          )
        : null) ||
      null;

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          studentId: matchedStudent?.id ?? null,
          admissionNo: matchedStudent?.admissionNo ?? null,
        },
        student: matchedStudent,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json(
      { authenticated: false, message: 'Session verification failed' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}