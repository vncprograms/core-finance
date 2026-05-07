import { Metadata } from 'next'
import { SEOStructuredData } from '@/components/SEOStructuredData'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

export const metadata: Metadata = {
  title: "Free Net Worth Tracker | Calculate & Monitor Net Worth | Core Finance",
  description: "Track your net worth automatically with our free calculator. Monitor assets, liabilities, and wealth growth in real-time. Start building wealth today.",
  keywords: [
    "net worth tracker",
    "free net worth calculator",
    "personal net worth monitoring",
    "wealth building tracker",
    "asset liability calculator",
    "financial net worth app",
    "net worth growth tracker",
    "personal wealth calculator",
    "net worth monitoring tool",
    "financial dashboard"
  ],
  openGraph: {
    title: "Free Net Worth Tracker | Automatic Wealth Monitoring",
    description: "Calculate and monitor your net worth automatically. Track assets, liabilities, and wealth growth in real-time.",
    url: "https://www.corefinance.com/net-worth-tracker"
  },
  alternates: {
    canonical: "https://www.corefinance.com/net-worth-tracker"
  }
}

export default function NetWorthTrackerPage() {
  return (
    <>
      <SEOStructuredData type="features" />
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-950/20 to-slate-950">
      
      {}
      <section className="relative px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">Net Worth Tracker</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-300">
            Automatically calculate and monitor your net worth by connecting all your financial accounts. Track assets, liabilities, and watch your wealth grow in real-time. Start building your financial future today.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link href="/auth">
              <Button className="bg-green-600 hover:bg-green-500 px-8 py-3 text-lg">
                Calculate Net Worth Free
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" className="px-8 py-3 text-lg">
                See How It Works
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-bold text-white mb-6">Your Net Worth Dashboard</h2>
            
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-6">
                <h3 className="text-lg font-semibold text-green-400 mb-2">Total Assets</h3>
                <p className="text-3xl font-bold text-white">$125,430</p>
                <p className="text-sm text-gray-400 mt-2">+12.3% this year</p>
              </div>
              
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
                <h3 className="text-lg font-semibold text-red-400 mb-2">Total Liabilities</h3>
                <p className="text-3xl font-bold text-white">$42,180</p>
                <p className="text-sm text-gray-400 mt-2">-5.2% this year</p>
              </div>
            </div>
            
            <div className="mt-6 rounded-xl border border-white/10 bg-gradient-to-r from-green-500/10 to-emerald-500/10 p-6">
              <h3 className="text-lg font-semibold text-white mb-2">Net Worth</h3>
              <p className="text-4xl font-bold text-white">$83,250</p>
              <p className="text-sm text-green-400 mt-2">+18.7% this year • On track for goals</p>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white/5">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center text-white sm:text-4xl">
            Comprehensive Net Worth Tracking
          </h2>
          
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Automatic Asset Tracking</h3>
              <p className="text-gray-300">Connect bank accounts, investment portfolios, real estate, and other assets to get a complete picture of your wealth.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Liability Monitoring</h3>
              <p className="text-gray-300">Track mortgages, loans, credit card debt, and other liabilities automatically as balances change.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Real-Time Updates</h3>
              <p className="text-gray-300">Your net worth updates automatically as markets fluctuate and you make financial transactions.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Historical Tracking</h3>
              <p className="text-gray-300">See your net worth growth over time with detailed charts and insights into what drove changes.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Goal Setting</h3>
              <p className="text-gray-300">Set net worth targets and get personalized recommendations to reach your financial goals faster.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Wealth Projections</h3>
              <p className="text-gray-300">AI-powered projections show how your net worth could grow based on current trends and strategies.</p>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center text-white sm:text-4xl">
            Track Every Asset & Liability
          </h2>
          
          <div className="mt-12 space-y-8">
            <div>
              <h3 className="text-xl font-semibold text-green-400 mb-4">Assets We Track</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  "Checking & Savings Accounts",
                  "Investment Portfolios",
                  "Retirement Accounts (401k, IRA)",
                  "Stocks & Bonds",
                  "Real Estate Properties",
                  "Cryptocurrency",
                  "Business Equity",
                  "Valuable Personal Items"
                ].map((asset) => (
                  <div key={asset} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
                    <div className="h-2 w-2 rounded-full bg-green-400"></div>
                    <span className="text-white">{asset}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-semibold text-red-400 mb-4">Liabilities We Track</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  "Mortgage Loans",
                  "Credit Card Debt",
                  "Auto Loans",
                  "Student Loans",
                  "Personal Loans",
                  "Business Loans",
                  "Tax Liabilities",
                  "Other Debts"
                ].map((liability) => (
                  <div key={liability} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
                    <div className="h-2 w-2 rounded-full bg-red-400"></div>
                    <span className="text-white">{liability}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white/5">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center text-white sm:text-4xl">
            Start Tracking Net Worth in Minutes
          </h2>
          
          <div className="mt-12 space-y-8">
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-green-600 text-white font-bold">1</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Connect Your Accounts</h3>
                <p className="text-gray-300">Securely link all your financial accounts - banks, investments, mortgages, and more.</p>
              </div>
            </div>
            
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-green-600 text-white font-bold">2</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Auto-Calculate Net Worth</h3>
                <p className="text-gray-300">We automatically calculate your total assets and liabilities for an accurate net worth.</p>
              </div>
            </div>
            
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-green-600 text-white font-bold">3</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Track Growth & Goals</h3>
                <p className="text-gray-300">Monitor your wealth growth over time and get AI recommendations to accelerate your progress.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Start Building Wealth Today
          </h2>
          <p className="mt-4 text-lg text-gray-300">
            Join thousands tracking their net worth and building wealth smarter with AI-powered insights.
          </p>
          <Link href="/auth" className="mt-8 inline-block">
            <Button className="bg-green-600 hover:bg-green-500 px-8 py-3 text-lg">
              Start Your Free Net Worth Tracker
            </Button>
          </Link>
        </div>
      </section>
      </div>
    </>
  )
}
