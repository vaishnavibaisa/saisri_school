import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export const dynamic = 'force-dynamic';

function getRedirectForRole(role: string, fallbackRole?: string): string {
  const normalized = String(role || '').trim().toUpperCase();
  const fallback = String(fallbackRole || '').trim().toLowerCase();

  if (normalized === 'ADMIN_4' || normalized === 'SUPER_ADMIN' || fallback === 'super admin') {
    return '/admin4';
  }
  if (
    normalized === 'ADMIN' ||
    normalized === 'ADMIN_1' ||
    normalized === 'ADMIN_2' ||
    fallback === 'basic admin'
  ) {
    return '/admin/dashboard';
  }
  if (normalized === 'TEACHER' || fallback === 'teacher') {
    return '/teacher/dashboard';
  }
  return '/student/dashboard';
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawLogin = String(body.email ?? body.identifier ?? body.username ?? '')
      .trim()
      .toLowerCase();
    const passwordInput = String(body.password ?? '').trim();

    if (!rawLogin || !passwordInput) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const user =
      (await prisma.user.findUnique({
        where: { email: rawLogin },
      })) ??
      (await prisma.user.findFirst({
        where: {
          username: {
            equals: rawLogin,
            mode: 'insensitive',
          },
        },
      }));

    if (!user || user.passwordHash !== passwordInput) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (user.isActive === false) {
      return NextResponse.json(
        { success: false, message: 'This account is inactive.' },
        { status: 403 }
      );
    }

    const roleUpper = String(user.role || 'STUDENT').trim().toUpperCase();
    const redirectUrl = getRedirectForRole(roleUpper, body.role);

    const sessionPayload = {
      userId: user.id,
      email: user.email,
      username: user.username,
      role: roleUpper,
      admissionNo: (user as any).admissionNo ?? null,
    };

    const cookieStore = await cookies();
    cookieStore.set('sms_session', JSON.stringify(sessionPayload), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return NextResponse.json(
      {
        success: true,
        role: roleUpper,
        redirectUrl,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: roleUpper,
        },
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Login failed.' },
      { status: 500 }
    );
  }
}