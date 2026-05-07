#!/bin/bash

echo "🔍 Getting OpenAI API keys from Vercel..."
echo ""

if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Installing..."
    npm install -g vercel
fi

echo "📝 Checking Vercel login status..."
vercel whoami &> /dev/null || vercel login

echo ""
echo "📥 Fetching environment variables from Vercel..."
echo ""

OPENAI_KEY=$(vercel env pull .env.vercel 2>/dev/null && grep "OPENAI_API_KEY" .env.vercel | cut -d '=' -f2- | head -1)
NEXT_PUBLIC_OPENAI_KEY=$(vercel env pull .env.vercel 2>/dev/null && grep "NEXT_PUBLIC_OPENAI_API_KEY" .env.vercel | cut -d '=' -f2- | head -1)

if [ -n "$OPENAI_KEY" ] && [ "$OPENAI_KEY" != "your_openai_api_key_here" ]; then
    echo "✅ Found OPENAI_API_KEY in Vercel"
    echo "   Key: ${OPENAI_KEY:0:10}...${OPENAI_KEY: -4}"
    echo ""
    echo "📝 Adding to .env.local..."
    
    if [ -f .env.local ]; then
        sed -i.bak '/^OPENAI_API_KEY=/d' .env.local
        sed -i.bak '/^NEXT_PUBLIC_OPENAI_API_KEY=/d' .env.local
    fi
    
    echo "" >> .env.local
    echo "# OpenAI Configuration (from Vercel)" >> .env.local
    echo "OPENAI_API_KEY=$OPENAI_KEY" >> .env.local
    
    if [ -n "$NEXT_PUBLIC_OPENAI_KEY" ] && [ "$NEXT_PUBLIC_OPENAI_KEY" != "your_openai_api_key_here" ]; then
        echo "NEXT_PUBLIC_OPENAI_API_KEY=$NEXT_PUBLIC_OPENAI_KEY" >> .env.local
    else
        echo "NEXT_PUBLIC_OPENAI_API_KEY=$OPENAI_KEY" >> .env.local
    fi
    
    echo "✅ Added OpenAI keys to .env.local"
    echo ""
    echo "🧪 Testing the key..."
    node test-openai.js "$OPENAI_KEY"
    
    rm -f .env.vercel .env.local.bak
    
else
    echo "❌ Could not find OpenAI API key in Vercel"
    echo ""
    echo "💡 Manual steps:"
    echo "1. Go to: https://vercel.com/dashboard"
    echo "2. Select your project"
    echo "3. Go to Settings → Environment Variables"
    echo "4. Find OPENAI_API_KEY"
    echo "5. Copy the value"
    echo "6. Run: node test-openai.js YOUR_KEY_HERE"
    echo ""
    echo "Or add manually to .env.local:"
    echo "OPENAI_API_KEY=your_openai_api_key_here"
    echo "NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here"
fi
