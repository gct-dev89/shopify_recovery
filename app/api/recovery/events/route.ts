import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireSubscription } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireSubscription(request);

    const store = await prisma.store.findUnique({
      where: { userId: user.id },
    });

    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      );
    }

    const events = await prisma.recoveryEvent.findMany({
      where: { storeId: store.id },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ events });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message === 'Subscription required') {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
    console.error('Get events error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

