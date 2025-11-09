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

    const templates = await prisma.emailTemplate.findMany({
      where: { storeId: store.id },
    });

    return NextResponse.json({ templates });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message === 'Subscription required') {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
    console.error('Get templates error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireSubscription(request);
    const { templateType, subject, body, isActive } = await request.json();

    const store = await prisma.store.findUnique({
      where: { userId: user.id },
    });

    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      );
    }

    const template = await prisma.emailTemplate.upsert({
      where: {
        storeId_templateType: {
          storeId: store.id,
          templateType,
        },
      },
      create: {
        storeId: store.id,
        templateType,
        subject,
        body,
        isActive: isActive !== false,
      },
      update: {
        subject,
        body,
        isActive: isActive !== false,
      },
    });

    return NextResponse.json({ template });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message === 'Subscription required') {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
    console.error('Update template error:', error);
    return NextResponse.json(
      { error: 'Failed to update template' },
      { status: 500 }
    );
  }
}

