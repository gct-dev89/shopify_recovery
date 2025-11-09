import { NextRequest, NextResponse } from 'next/server';
import { shopify } from '@/lib/shopify';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const shop = searchParams.get('shop');
    const code = searchParams.get('code');

    if (!shop || !code) {
      return NextResponse.redirect(new URL('/dashboard?error=invalid_callback', request.url));
    }

    const callbackResponse = await shopify.auth.callback({
      rawRequest: request,
      rawResponse: new Response(),
    });

    const session = callbackResponse.session;
    if (!session) {
      return NextResponse.redirect(new URL('/dashboard?error=no_session', request.url));
    }

    // Store or update store connection
    await prisma.store.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        shopifyShop: shop,
        shopifyAccessToken: session.accessToken || '',
        shopifyScope: session.scope || '',
      },
      update: {
        shopifyShop: shop,
        shopifyAccessToken: session.accessToken || '',
        shopifyScope: session.scope || '',
        isActive: true,
      },
    });

    return NextResponse.redirect(new URL('/dashboard?connected=true', request.url));
  } catch (error) {
    console.error('Shopify callback error:', error);
    return NextResponse.redirect(new URL('/dashboard?error=connection_failed', request.url));
  }
}

