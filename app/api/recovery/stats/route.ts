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
    });

    const totalRecovered = events
      .filter(e => e.status === 'recovered')
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    const pendingCount = events.filter(e => e.status === 'pending').length;

    return NextResponse.json({
      totalRecovered,
      pendingCount,
      totalEvents: events.length,
    });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message === 'Subscription required') {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
    console.error('Get stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}

