#!/bin/bash


AUTH_TOKEN="${1:-}"
BASE_URL="${BASE_URL:-https://usecorefinance.com}"

if [ -z "$AUTH_TOKEN" ]; then
    echo "❌ Error: Auth token required"
    echo "Usage: ./test-stripe-api.sh YOUR_AUTH_TOKEN"
    exit 1
fi

echo "🧪 Testing Stripe API Endpoints..."
echo "Base URL: $BASE_URL"
echo ""

echo "📋 Test 1: Get Subscription Status"
echo "GET $BASE_URL/api/stripe/subscription-status"
STATUS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/api/stripe/subscription-status" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -H "Content-Type: application/json")

HTTP_CODE=$(echo "$STATUS_RESPONSE" | tail -n1)
BODY=$(echo "$STATUS_RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Status: $HTTP_CODE"
    echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
else
    echo "❌ Status: $HTTP_CODE"
    echo "$BODY"
fi
echo ""

echo "💳 Test 2: Create Checkout Session"
echo "POST $BASE_URL/api/stripe/create-checkout-session"
CHECKOUT_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/stripe/create-checkout-session" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"planName": "premium"}')

HTTP_CODE=$(echo "$CHECKOUT_RESPONSE" | tail -n1)
BODY=$(echo "$CHECKOUT_RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Status: $HTTP_CODE"
    echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
    
    URL=$(echo "$BODY" | jq -r '.url // empty' 2>/dev/null)
    if [ -n "$URL" ] && [ "$URL" != "null" ]; then
        echo ""
        echo "🔗 Checkout URL: $URL"
    fi
else
    echo "❌ Status: $HTTP_CODE"
    echo "$BODY"
fi
echo ""

echo "🔐 Test 3: Create Customer Portal Session"
echo "POST $BASE_URL/api/stripe/customer-portal"
PORTAL_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/stripe/customer-portal" \
  -H "Authorization: Bearer $AUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"returnUrl": "https://usecorefinance.com/settings"}')

HTTP_CODE=$(echo "$PORTAL_RESPONSE" | tail -n1)
BODY=$(echo "$PORTAL_RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Status: $HTTP_CODE"
    echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
elif [ "$HTTP_CODE" = "404" ]; then
    echo "⚠️  Status: $HTTP_CODE (No subscription found - this is expected for free users)"
    echo "$BODY"
else
    echo "❌ Status: $HTTP_CODE"
    echo "$BODY"
fi
echo ""

echo "✅ Testing complete!"
echo ""
echo "Next steps:"
echo "1. If checkout session created successfully, copy the URL and test in browser"
echo "2. Use test card: 4242 4242 4242 4242"
echo "3. Complete payment and verify webhook fires"
echo "4. Check subscription status again to verify activation"





