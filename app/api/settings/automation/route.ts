import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireSubscription } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireSubscription(request);

    const store = await prisma.store.findUnique({
      where: { userId: user.id },
      select: { automationEnabled: true, shopifyShop: true },
    });

    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ store });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message === 'Subscription required') {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
    console.error('Get automation error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch automation settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireSubscription(request);
    const { automationEnabled } = await request.json();

    const store = await prisma.store.update({
      where: { userId: user.id },
      data: { automationEnabled: automationEnabled === true },
    });

    return NextResponse.json({ store });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message === 'Subscription required') {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
    console.error('Update automation error:', error);
    return NextResponse.json(
      { error: 'Failed to update automation' },
      { status: 500 }
    );
  }
}
