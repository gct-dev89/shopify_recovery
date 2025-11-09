import { NextRequest, NextResponse } from 'next/server';
import { shopify } from '@/lib/shopify';
import { requireAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const shop = searchParams.get('shop');

    if (!shop) {
      return NextResponse.json(
        { error: 'Shop parameter is required' },
        { status: 400 }
      );
    }

    const authRoute = await shopify.auth.begin({
      shop,
      callbackPath: '/api/shopify/callback',
      isOnline: false,
      rawRequest: request,
      rawResponse: new Response(),
    });

    return NextResponse.redirect(authRoute);
  } catch (error) {
    console.error('Shopify connect error:', error);
    return NextResponse.json(
      { error: 'Failed to initiate Shopify connection' },
      { status: 500 }
    );
  }
}

