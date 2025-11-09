# Testing Guide

## Quick Local Testing (Without External Services)

You can test most of the app locally without setting up Shopify, Stripe, or SendGrid initially.

### 1. Start the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 2. Test Basic Functionality

#### ✅ Test User Registration & Login
1. Go to `http://localhost:3000`
2. Click "Get started" or go to `/register`
3. Create an account with email and password
4. You'll be redirected to dashboard (subscription check will fail, but you can see the UI)

#### ✅ Test Dashboard UI
- Even without subscription, you can see the dashboard structure
- Stats will show 0 values
- Event table will be empty

#### ✅ Test Settings Page
- Navigate to `/settings`
- You can view and edit email templates
- Toggle automation settings (won't work without Shopify connection)

### 3. Testing with Mock Data (Optional)

You can manually add test data to the database using Prisma Studio:

```bash
npm run db:studio
```

This opens a GUI at `http://localhost:5555` where you can:
- View all tables
- Manually create recovery events
- Update user subscription status to "active" for testing dashboard features

### 4. Full Integration Testing

To test the complete flow, you'll need:

#### A. Stripe (for subscription)
1. Create a Stripe account (free test mode)
2. Create a product: €10/month recurring
3. Get the Price ID
4. Add to `.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_PRICE_ID=price_...
   ```
5. Test subscription flow:
   - Use test card: `4242 4242 4242 4242`
   - Any future expiry date
   - Any 3-digit CVC

#### B. Shopify (for store connection)
1. Create a Shopify Partner account
2. Create a development store
3. Create an app in Partner Dashboard
4. Set redirect URL: `http://localhost:3000/api/shopify/callback`
5. Add to `.env`:
   ```
   SHOPIFY_API_KEY=your_key
   SHOPIFY_API_SECRET=your_secret
   ```

#### C. SendGrid (for emails)
1. Sign up for free account (100 emails/day)
2. Verify sender email
3. Generate API key
4. Add to `.env`:
   ```
   SENDGRID_API_KEY=SG....
   SENDGRID_FROM_EMAIL=your-verified-email@domain.com
   ```

## Testing Checklist

### ✅ Basic Features
- [ ] User registration works
- [ ] User login works
- [ ] Dashboard loads (shows subscription required message)
- [ ] Settings page loads
- [ ] Email templates can be edited
- [ ] Automation toggle works

### ✅ With Stripe
- [ ] Subscription checkout redirects to Stripe
- [ ] After payment, dashboard becomes accessible
- [ ] Subscription status updates correctly

### ✅ With Shopify
- [ ] Store connection OAuth flow works
- [ ] Store appears in settings after connection
- [ ] Webhooks can be received (use ngrok for local testing)

### ✅ With SendGrid
- [ ] Recovery emails are sent when webhooks trigger
- [ ] Email templates are used correctly
- [ ] Events are marked as "sent" after email delivery

## Local Webhook Testing

To test Shopify webhooks locally, use ngrok:

```bash
# Install ngrok
npm install -g ngrok

# Start your Next.js app
npm run dev

# In another terminal, expose localhost
ngrok http 3000

# Use the ngrok URL in Shopify webhook settings:
# https://your-ngrok-url.ngrok.io/api/webhooks/shopify
```

## Common Issues

**"Subscription required" error:**
- Update user in database: Set `subscriptionStatus` to "active" for testing

**Shopify OAuth fails:**
- Make sure redirect URL in Shopify app settings matches exactly
- Check that SHOPIFY_API_KEY and SHOPIFY_API_SECRET are set

**Webhooks not working:**
- Verify webhook URL is accessible (use ngrok for local)
- Check HMAC signature verification
- Ensure webhook events are enabled in Shopify

**Emails not sending:**
- Verify SendGrid API key is correct
- Check that sender email is verified in SendGrid
- Look at server logs for SendGrid errors

