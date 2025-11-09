import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { sendRecoveryEmail } from '@/lib/sendgrid';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const hmac = request.headers.get('x-shopify-hmac-sha256');
    const topic = request.headers.get('x-shopify-topic');
    const shop = request.headers.get('x-shopify-shop-domain');

    if (!shop || !hmac || !topic) {
      return NextResponse.json({ error: 'Missing headers' }, { status: 400 });
    }

    // Verify webhook HMAC
    if (process.env.SHOPIFY_API_SECRET) {
      const hash = crypto
        .createHmac('sha256', process.env.SHOPIFY_API_SECRET)
        .update(body, 'utf8')
        .digest('base64');

      if (hash !== hmac) {
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
      }
    }

    const data = JSON.parse(body);

    // Find store
    const store = await prisma.store.findUnique({
      where: { shopifyShop: shop },
      include: { emailTemplates: true },
    });

    if (!store || !store.automationEnabled) {
      return NextResponse.json({ message: 'Store not found or automation disabled' });
    }

    // Handle different webhook topics
    if (topic === 'orders/create' || topic === 'orders/updated') {
      // Check if this is a failed payment
      if (data.financial_status === 'pending' || data.financial_status === 'partially_paid') {
        await handleFailedPayment(store.id, data);
      }
    } else if (topic === 'checkouts/create' || topic === 'checkouts/update') {
      // Handle abandoned checkout
      if (data.abandoned_checkout_url) {
        await handleAbandonedCheckout(store.id, data);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

async function handleFailedPayment(storeId: string, order: any) {
  try {
    // Create recovery event
    const event = await prisma.recoveryEvent.create({
      data: {
        storeId,
        eventType: 'failed_payment',
        customerEmail: order.email,
        customerName: `${order.customer?.first_name || ''} ${order.customer?.last_name || ''}`.trim(),
        orderId: order.id?.toString(),
        amount: parseFloat(order.total_price || '0'),
        currency: order.currency || 'EUR',
        status: 'pending',
      },
    });

    // Get email template
    const template = await prisma.emailTemplate.findUnique({
      where: {
        storeId_templateType: {
          storeId,
          templateType: 'failed_payment',
        },
      },
    });

    if (template && template.isActive) {
      // Send recovery email
      const emailSent = await sendRecoveryEmail(
        order.email,
        template.subject,
        template.body.replace('{{orderId}}', order.id?.toString() || ''),
        process.env.SENDGRID_FROM_EMAIL
      );

      if (emailSent) {
        await prisma.recoveryEvent.update({
          where: { id: event.id },
          data: {
            status: 'sent',
            emailSentAt: new Date(),
          },
        });
      }
    }
  } catch (error) {
    console.error('Failed payment handling error:', error);
  }
}

async function handleAbandonedCheckout(storeId: string, checkout: any) {
  try {
    // Create recovery event
    const event = await prisma.recoveryEvent.create({
      data: {
        storeId,
        eventType: 'abandoned_checkout',
        customerEmail: checkout.email,
        customerName: checkout.customer?.first_name || checkout.billing_address?.name,
        checkoutId: checkout.id?.toString(),
        amount: parseFloat(checkout.total_price || '0'),
        currency: checkout.currency || 'EUR',
        status: 'pending',
      },
    });

    // Get email template
    const template = await prisma.emailTemplate.findUnique({
      where: {
        storeId_templateType: {
          storeId,
          templateType: 'abandoned_checkout',
        },
      },
    });

    if (template && template.isActive) {
      // Send recovery email
      const emailSent = await sendRecoveryEmail(
        checkout.email,
        template.subject,
        template.body.replace('{{checkoutUrl}}', checkout.abandoned_checkout_url || ''),
        process.env.SENDGRID_FROM_EMAIL
      );

      if (emailSent) {
        await prisma.recoveryEvent.update({
          where: { id: event.id },
          data: {
            status: 'sent',
            emailSentAt: new Date(),
          },
        });
      }
    }
  } catch (error) {
    console.error('Abandoned checkout handling error:', error);
  }
}

