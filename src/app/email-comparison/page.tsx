"use client";
import { getAllEmailProviders, getAllAuthProviders } from '@/lib/email-providers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CheckCircle, XCircle, Star, Zap, DollarSign } from 'lucide-react';

export default function EmailComparisonPage() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://usecorefinance.com';
  const emailProviders = getAllEmailProviders();
  const authProviders = getAllAuthProviders();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            📧 Email Service Comparison
          </h1>
          <p className="text-xl text-white/70">
            Choose the best email service for your CORE Finance app
          </p>
        </div>

        {}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            Email Service Providers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {emailProviders.map((provider) => (
              <Card key={provider.key} className="neon-glass">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl text-white">{provider.name}</CardTitle>
                    {provider.cost === 'Free' && (
                      <Star className="w-6 h-6 text-yellow-400" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 font-medium">{provider.cost}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="text-white font-semibold mb-2">Free Tier:</h4>
                    <p className="text-white/70 text-sm">{provider.freeLimit}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-white font-semibold mb-2">Setup:</h4>
                    <p className="text-white/70 text-sm">{provider.setup}</p>
                  </div>

                  <div>
                    <h4 className="text-white font-semibold mb-2">Pros:</h4>
                    <ul className="space-y-1">
                      {provider.pros.map((pro, index) => (
                        <li key={index} className="flex items-center gap-2 text-green-400 text-sm">
                          <CheckCircle className="w-4 h-4" />
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-white font-semibold mb-2">Cons:</h4>
                    <ul className="space-y-1">
                      {provider.cons.map((con, index) => (
                        <li key={index} className="flex items-center gap-2 text-red-400 text-sm">
                          <XCircle className="w-4 h-4" />
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4">
                    <Button 
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                      onClick={() => {
                        const config = `
SMTP_HOST=${provider.host}
SMTP_PORT=${provider.port}
SMTP_SECURE=${provider.secure}
SMTP_USER=your_${provider.key}_username
SMTP_PASS=your_${provider.key}_password
SMTP_FROM=noreply@usecorefinance.com
                        `;
                        navigator.clipboard.writeText(config);
                        alert('Configuration copied to clipboard!');
                      }}
                    >
                      Copy Configuration
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            Authentication Providers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {authProviders.map((provider) => (
              <Card key={provider.key} className="neon-glass">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl text-white">{provider.name}</CardTitle>
                    {provider.cost === 'Free' && (
                      <Star className="w-6 h-6 text-yellow-400" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 font-medium">{provider.cost}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="text-white font-semibold mb-2">Free Tier:</h4>
                    <p className="text-white/70 text-sm">{provider.freeLimit}</p>
                  </div>

                  {provider.emailLimit && (
                    <div>
                      <h4 className="text-white font-semibold mb-2">Email Limit:</h4>
                      <p className="text-white/70 text-sm">{provider.emailLimit}</p>
                    </div>
                  )}
                  
                  <div>
                    <h4 className="text-white font-semibold mb-2">Features:</h4>
                    <ul className="space-y-1">
                      {provider.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2 text-blue-400 text-sm">
                          <Zap className="w-4 h-4" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-white font-semibold mb-2">Pros:</h4>
                    <ul className="space-y-1">
                      {provider.pros.map((pro, index) => (
                        <li key={index} className="flex items-center gap-2 text-green-400 text-sm">
                          <CheckCircle className="w-4 h-4" />
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-white font-semibold mb-2">Cons:</h4>
                    <ul className="space-y-1">
                      {provider.cons.map((con, index) => (
                        <li key={index} className="flex items-center gap-2 text-red-400 text-sm">
                          <XCircle className="w-4 h-4" />
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {}
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            🎯 My Recommendations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-bold text-white mb-4">For Testing:</h3>
              <ul className="space-y-2 text-white/70">
                <li>• <strong className="text-green-400">Gmail</strong> - 500 emails/day free</li>
                <li>• <strong className="text-green-400">SendGrid</strong> - 100 emails/day forever</li>
                <li>• <strong className="text-green-400">Mailjet</strong> - 6,000 emails/month</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-4">For Production:</h3>
              <ul className="space-y-2 text-white/70">
                <li>• <strong className="text-blue-400">AWS SES</strong> - 62k emails/month free</li>
                <li>• <strong className="text-blue-400">Resend</strong> - Modern API, great UX</li>
                <li>• <strong className="text-blue-400">Postmark</strong> - 99.9% deliverability</li>
              </ul>
            </div>
          </div>
        </div>

        {}
        <div className="text-center mt-12">
          <h3 className="text-xl font-bold text-white mb-4">
            Email Configuration Complete
          </h3>
          <p className="text-white/70 mb-6">
            IONOS SMTP is configured and ready for production use.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
              onClick={() => window.open(appUrl, '_blank')}
            >
              Go to Home
            </Button>
            <Button 
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10"
              onClick={() => window.open(`${appUrl}/budgets`, '_blank')}
            >
              View Budgets
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
