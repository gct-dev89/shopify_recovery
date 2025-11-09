# Quick Setup Guide

## Prerequisites

- Node.js 18+ installed
- A Shopify Partner account
- A Stripe account
- A SendGrid account

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy the example environment file and fill in your credentials:

```bash
# Create .env file with these variables:
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-secret-here"

# Shopify App Credentials (from Partner Dashboard)
SHOPIFY_API_KEY="your-api-key"
SHOPIFY_API_SECRET="your-api-secret"
SHOPIFY_APP_SCOPES="read_orders,read_checkouts,write_orders"

# SendGrid (Free tier: 100 emails/day)
SENDGRID_API_KEY="your-sendgrid-api-key"
SENDGRID_FROM_EMAIL="noreply@yourdomain.com"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRICE_ID="price_..." # Create a €10/month product in Stripe
```

### 3. Initialize Database

```bash
npm run db:generate
npm run db:push
```

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## Shopify App Configuration

1. Go to [Shopify Partner Dashboard](https://partners.shopify.com)
2. Create a new app
3. Configure:
   - **App URL**: `https://yourdomain.com` (or `http://localhost:3000` for dev)
   - **Allowed redirection URL(s)**: `https://yourdomain.com/api/shopify/callback`
   - **Webhooks**:
     - `orders/create` → `https://yourdomain.com/api/webhooks/shopify`
     - `orders/updated` → `https://yourdomain.com/api/webhooks/shopify`
     - `checkouts/create` → `https://yourdomain.com/api/webhooks/shopify`
     - `checkouts/update` → `https://yourdomain.com/api/webhooks/shopify`

## Stripe Configuration

1. Create a product in Stripe Dashboard
2. Set price to €10/month (recurring)
3. Copy the Price ID to `STRIPE_PRICE_ID` in `.env`
4. Set up webhook endpoint: `https://yourdomain.com/api/webhooks/stripe`
5. Subscribe to events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
6. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

## SendGrid Configuration

1. Sign up at [SendGrid](https://sendgrid.com) (free tier)
2. Verify your sender email address
3. Generate an API key
4. Add to `.env` file

## Testing the App

1. **Register**: Create an account at `/register`
2. **Subscribe**: Complete Stripe checkout (use test card: 4242 4242 4242 4242)
3. **Connect Store**: Go to Settings and connect your Shopify store
4. **Configure Templates**: Customize email templates in Settings
5. **Test Webhooks**: Create a test order in Shopify to trigger recovery emails

## Deployment to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add all environment variables
4. Deploy

**Note**: SQLite works on Vercel but data is ephemeral. For production, consider migrating to a managed database.

## Troubleshooting

- **Database errors**: Run `npm run db:push` again
- **Shopify OAuth fails**: Check redirect URLs match exactly
- **Webhooks not working**: Verify HMAC secret and webhook URLs
- **Emails not sending**: Check SendGrid API key and verified sender email

