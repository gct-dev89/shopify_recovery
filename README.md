# Shopify Recovery - Failed Payment & Abandoned Cart Recovery App

A lean SaaS MVP for recovering failed subscription payments and abandoned checkouts from Shopify stores via automated email campaigns.

## Features

- ✅ Detect failed subscription payments and abandoned checkouts from connected Shopify stores
- ✅ Automatically send email recovery messages via SendGrid (free tier)
- ✅ Track recovery events in SQLite database via Prisma
- ✅ Dashboard showing recovered revenue, pending events, and event history
- ✅ Settings page to edit email templates and toggle automation
- ✅ Shopify OAuth flow to connect stores
- ✅ Stripe subscription billing (€10/month) with access control

## Tech Stack

- **Frontend**: Next.js 16 + Tailwind CSS
- **Backend**: Next.js API Routes (Node.js)
- **Database**: SQLite with Prisma ORM
- **Email**: SendGrid (free tier)
- **Payment**: Stripe subscriptions
- **Shopify Integration**: OAuth + Webhooks

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-change-in-production"

# Shopify
SHOPIFY_API_KEY="your-shopify-api-key"
SHOPIFY_API_SECRET="your-shopify-api-secret"
SHOPIFY_APP_SCOPES="read_orders,read_checkouts,write_orders"

# SendGrid
SENDGRID_API_KEY="your-sendgrid-api-key"
SENDGRID_FROM_EMAIL="noreply@yourdomain.com"

# Stripe
STRIPE_SECRET_KEY="sk_test_your-stripe-secret-key"
STRIPE_PUBLISHABLE_KEY="pk_test_your-stripe-publishable-key"
STRIPE_WEBHOOK_SECRET="whsec_your-stripe-webhook-secret"
STRIPE_PRICE_ID="price_your-monthly-price-id"
```

### 3. Database Setup

```bash
npx prisma generate
npx prisma db push
```

### 4. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Shopify App Setup

1. Create a Shopify App in your Partner Dashboard
2. Set the App URL to: `https://yourdomain.com`
3. Set the Allowed redirection URL(s) to: `https://yourdomain.com/api/shopify/callback`
4. Configure webhooks:
   - `orders/create` → `https://yourdomain.com/api/webhooks/shopify`
   - `orders/updated` → `https://yourdomain.com/api/webhooks/shopify`
   - `checkouts/create` → `https://yourdomain.com/api/webhooks/shopify`
   - `checkouts/update` → `https://yourdomain.com/api/webhooks/shopify`

## Stripe Setup

1. Create a Stripe account and get your API keys
2. Create a product with a €10/month recurring price
3. Copy the Price ID to `STRIPE_PRICE_ID` in your `.env`
4. Set up webhook endpoint: `https://yourdomain.com/api/webhooks/stripe`
5. Subscribe to events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`

## SendGrid Setup

1. Create a SendGrid account (free tier: 100 emails/day)
2. Generate an API key
3. Verify your sender email address
4. Add the API key to your `.env` file

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add all environment variables
4. Deploy

The SQLite database file will be stored in Vercel's filesystem. For production, consider migrating to a managed database service.

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/          # Authentication endpoints
│   │   ├── shopify/       # Shopify OAuth endpoints
│   │   ├── webhooks/      # Webhook handlers
│   │   ├── stripe/        # Stripe checkout
│   │   ├── recovery/      # Recovery stats & events
│   │   └── settings/      # Settings endpoints
│   ├── dashboard/         # Dashboard page
│   ├── settings/          # Settings page
│   ├── login/             # Login page
│   └── register/          # Registration page
├── lib/
│   ├── prisma.ts          # Prisma client
│   ├── auth.ts            # Authentication utilities
│   ├── shopify.ts         # Shopify API client
│   ├── stripe.ts          # Stripe client
│   └── sendgrid.ts        # SendGrid email service
└── prisma/
    └── schema.prisma      # Database schema
```

## Usage

1. **Register/Login**: Create an account or sign in
2. **Subscribe**: Complete Stripe checkout to activate subscription
3. **Connect Store**: Connect your Shopify store via OAuth
4. **Configure Templates**: Customize email templates in Settings
5. **Enable Automation**: Toggle automation on/off in Settings
6. **Monitor**: View recovery stats and events in Dashboard

## Cost Breakdown (MVP Budget ~€100)

- **Vercel**: Free tier (sufficient for MVP)
- **SendGrid**: Free tier (100 emails/day)
- **Stripe**: 2.9% + €0.25 per transaction (only when customers subscribe)
- **Domain**: ~€10-15/year (optional)
- **Total**: ~€10-15 for domain (if needed)

## License

MIT
