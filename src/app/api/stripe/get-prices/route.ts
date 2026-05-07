import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function GET(request: NextRequest) {
  try {
    if (!stripe) {
      return NextResponse.json(
        { error: 'Stripe is not configured' },
        { status: 500 }
      );
    }

    const premiumPrices = await stripe.prices.list({
      product: 'prod_TFqHgjU36cF0TX',
      active: true,
    });

    return NextResponse.json({
      premium: {
        product_id: 'prod_TFqHgjU36cF0TX',
        prices: premiumPrices.data,
      },
    });
  } catch (error) {
    console.error('Error fetching prices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch prices' },
      { status: 500 }
    );
  }
}
