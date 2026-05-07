const fs = require('fs');
const path = require('path');

const envContent = `# ===========================================

NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

NEXT_PUBLIC_APP_NAME=Core Finance
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

PLAID_CLIENT_ID=your_plaid_client_id_here
PLAID_SECRET=your_plaid_secret_here
PLAID_ENV=sandbox

STRIPE_SECRET_KEY=your_stripe_secret_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key_here
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret_here

STRIPE_PRO_PRODUCT_ID=prod_your_pro_product_id_here
STRIPE_PREMIUM_PRODUCT_ID=prod_your_premium_product_id_here
STRIPE_PRO_MONTHLY_PRICE_ID=price_your_pro_monthly_price_id_here
STRIPE_PREMIUM_MONTHLY_PRICE_ID=price_your_premium_monthly_price_id_here

NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
`;

const envPath = path.join(__dirname, '.env.local');

try {
  if (fs.existsSync(envPath)) {
    console.log('✅ .env.local already exists');
    console.log('📝 Please update your Stripe keys in .env.local');
  } else {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env.local file');
    console.log('📝 Please update your Stripe keys in .env.local');
  }
  
  console.log('\n🔧 Next steps:');
  console.log('1. Get your Stripe keys from: https://dashboard.stripe.com/apikeys');
  console.log('2. Update STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in .env.local');
  console.log('3. Create products and prices in Stripe Dashboard');
  console.log('4. Update the product/price IDs in .env.local');
  console.log('5. Run: npm run dev');
  
} catch (error) {
  console.error('❌ Error creating .env.local:', error.message);
}
