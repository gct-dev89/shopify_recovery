import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import { prisma } from './prisma';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'development-secret';

export interface AuthUser {
  id: string;
  email: string;
}

export async function getAuthUser(request: NextRequest): Promise<AuthUser | null> {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) return null;

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true },
    });

    return user;
  } catch {
    return null;
  }
}

export function createAuthToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '30d' });
}

export async function requireAuth(request: NextRequest): Promise<AuthUser> {
  const user = await getAuthUser(request);
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

export async function requireSubscription(request: NextRequest): Promise<AuthUser> {
  const user = await requireAuth(request);
  
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { subscriptionStatus: true, subscriptionCurrentPeriodEnd: true },
  });

  if (!dbUser || dbUser.subscriptionStatus !== 'active') {
    throw new Error('Subscription required');
  }

  if (dbUser.subscriptionCurrentPeriodEnd && dbUser.subscriptionCurrentPeriodEnd < new Date()) {
    throw new Error('Subscription expired');
  }

  return user;
}

