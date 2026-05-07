import { Metadata } from 'next'
import { SEOStructuredData } from '@/components/SEOStructuredData'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

export const metadata: Metadata = {
  title: "Free Budget Tracker App | AI-Powered Budget Planning | Core Finance",
  description: "Track your budget automatically with AI-powered expense categorization. Create personalized budgets, monitor spending, and reach your financial goals faster. Start free today.",
  keywords: [
    "budget tracker app",
    "free budget planner",
    "AI budget tracking",
    "automatic budget categorization", 
    "personal budget software",
    "monthly budget tracker",
    "expense budget planner",
    "budgeting tool",
    "smart budget app",
    "budget monitoring app"
  ],
  openGraph: {
    title: "Free AI Budget Tracker | Automatic Expense Categorization",
    description: "Transform your budgeting with AI-powered tracking. Automatically categorize expenses, monitor spending, and reach financial goals faster.",
    url: "https://www.corefinance.com/budget-tracker"
  },
  alternates: {
    canonical: "https://www.corefinance.com/budget-tracker"
  }
}

export default function BudgetTrackerPage() {
  return (
    <>
      <SEOStructuredData type="features" />
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950/20 to-slate-950">
      
      {}
      <section className="relative px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            AI-Powered <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Budget Tracker</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-300">
            Stop manual budgeting. Our AI automatically tracks your expenses, categorizes spending, and creates personalized budgets that adapt to your financial life. Join thousands who've transformed their budgeting with smart automation.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link href="/auth">
              <Button className="bg-blue-600 hover:bg-blue-500 px-8 py-3 text-lg">
                Start Free Budget Tracking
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
      <section id="features" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center text-white sm:text-4xl">
            Smart Budget Tracking Features
          </h2>
          
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Automatic Expense Categorization</h3>
              <p className="text-gray-300">AI automatically categorizes every transaction from groceries to subscriptions, saving you hours of manual work.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Dynamic Budget Adjustments</h3>
              <p className="text-gray-300">Your budgets adapt automatically to your spending patterns and income changes, keeping you on track.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Real-Time Budget Monitoring</h3>
              <p className="text-gray-300">Get instant alerts when you're approaching budget limits and receive personalized recommendations to stay on track.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Goal-Based Budgeting</h3>
              <p className="text-gray-300">Set savings goals and let AI create optimal budgets to help you reach them faster without sacrificing lifestyle.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Multi-Account Tracking</h3>
              <p className="text-gray-300">Connect all your accounts - checking, savings, credit cards - for a complete view of your budget across all finances.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Spending Insights</h3>
              <p className="text-gray-300">Discover spending patterns, identify savings opportunities, and get actionable insights to optimize your budget.</p>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white/5">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center text-white sm:text-4xl">
            How Our AI Budget Tracker Works
          </h2>
          
          <div className="mt-12 space-y-8">
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white font-bold">1</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Connect Your Accounts</h3>
                <p className="text-gray-300">Securely link your bank accounts, credit cards, and financial institutions using bank-level encryption.</p>
              </div>
            </div>
            
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white font-bold">2</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">AI Analyzes Your Spending</h3>
                <p className="text-gray-300">Our AI automatically categorizes transactions and identifies your spending patterns within minutes.</p>
              </div>
            </div>
            
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white font-bold">3</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Get Personalized Budgets</h3>
                <p className="text-gray-300">Receive AI-generated budget recommendations tailored to your income, goals, and spending habits.</p>
              </div>
            </div>
            
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white font-bold">4</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Track & Optimize</h3>
                <p className="text-gray-300">Monitor progress, get real-time alerts, and receive ongoing recommendations to improve your financial health.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Start Budgeting Smarter Today
          </h2>
          <p className="mt-4 text-lg text-gray-300">
            Join thousands of users who've transformed their financial lives with AI-powered budget tracking.
          </p>
          <Link href="/auth" className="mt-8 inline-block">
            <Button className="bg-blue-600 hover:bg-blue-500 px-8 py-3 text-lg">
              Start Your Free Budget Tracker
            </Button>
          </Link>
        </div>
      </section>
      </div>
    </>
  )
}
