#!/bin/bash

# 🚀 UFC ANALYZER - QUICK DEPLOYMENT SCRIPT
# Run this script to prepare your project for deployment

echo "🦸 UFC ANALYZER - SUPERMAN DEPLOYMENT SCRIPT"
echo "============================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found!"
    echo "📝 Creating .env from .env.example..."
    cp .env.example .env
    echo "✅ .env created. Please update it with your real credentials."
    echo ""
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Run build
echo "🔨 Building project..."
npm run build

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ BUILD SUCCESSFUL!"
    echo ""
    echo "📊 Build Summary:"
    ls -lh dist/index.html 2>/dev/null && echo "   - HTML: Ready"
    ls -lh dist/assets/*.js 2>/dev/null | wc -l | xargs echo "   - JS Files:"
    ls -lh dist/assets/*.css 2>/dev/null | wc -l | xargs echo "   - CSS Files:"
    echo ""
    echo "🚀 Next Steps:"
    echo "   1. npm run preview  (Test production build locally)"
    echo "   2. Deploy to Vercel: vercel"
    echo "   3. Deploy to Netlify: netlify deploy"
    echo ""
    echo "📝 Don't forget to add environment variables to your hosting platform:"
    echo "   - VITE_SUPABASE_URL"
    echo "   - VITE_SUPABASE_ANON_KEY"
    echo "   - VITE_MMA_STATS_KEY"
    echo "   - VITE_MMA_STATS_HOST"
    echo ""
    echo "💪 DEPLOYMENT READY - SUPERMAN MODE ACTIVATED!"
else
    echo ""
    echo "❌ BUILD FAILED"
    echo "Check the error messages above and fix any issues."
    exit 1
fi
