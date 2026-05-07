import { Metadata } from 'next'
import { SEOStructuredData } from '@/components/SEOStructuredData'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

export const metadata: Metadata = {
  title: "Free Expense Tracker App | Automatic Expense Categorization | Core Finance",
  description: "Track expenses automatically with AI-powered categorization. Monitor spending patterns, get real-time alerts, and save money effortlessly. Start tracking expenses free today.",
  keywords: [
    "expense tracker app",
    "free expense tracking",
    "automatic expense categorization",
    "spending tracker",
    "personal expense manager",
    "daily expense tracker",
    "business expense tracker",
    "expense monitoring app",
    "smart expense tracking",
    "expense analysis tool"
  ],
  openGraph: {
    title: "Free AI Expense Tracker | Automatic Categorization & Insights",
    description: "Automatically track and categorize expenses with AI. Monitor spending patterns, get insights, and save money effortlessly.",
    url: "https://www.corefinance.com/expense-tracker"
  },
  alternates: {
    canonical: "https://www.corefinance.com/expense-tracker"
  }
}

export default function ExpenseTrackerPage() {
  return (
    <>
      <SEOStructuredData type="features" />
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950">
      
      {}
      <section className="relative px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            AI <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Expense Tracker</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-300">
            Stop manually tracking every purchase. Our AI automatically categorizes expenses from all your accounts, identifies spending patterns, and helps you save money without the hassle. Start tracking expenses effortlessly today.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link href="/auth">
              <Button className="bg-purple-600 hover:bg-purple-500 px-8 py-3 text-lg">
                Start Free Expense Tracking
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" className="px-8 py-3 text-lg">
                See Features
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center text-white sm:text-4xl">
            Why Choose Our AI Expense Tracker?
          </h2>
          
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">100% Automatic Tracking</h3>
              <p className="text-gray-300">No manual entry required. Connect your accounts once and track every expense automatically in real-time.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Smart Categorization</h3>
              <p className="text-gray-300">AI recognizes merchants and automatically categorizes expenses into groceries, dining, shopping, and more.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Spending Insights</h3>
              <p className="text-gray-300">Discover where your money goes with detailed analytics and personalized recommendations to reduce expenses.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Real-Time Alerts</h3>
              <p className="text-gray-300">Get instant notifications for unusual spending and when you're approaching your expense limits.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Multi-Account Support</h3>
              <p className="text-gray-300">Track expenses across all your accounts - credit cards, debit cards, and digital wallets in one place.</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-white mb-3">Tax & Business Ready</h3>
              <p className="text-gray-300">Export expense reports, categorize business expenses, and simplify tax preparation with organized records.</p>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white/5">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center text-white sm:text-4xl">
            Track Every Expense Category
          </h2>
          
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Groceries & Food",
              "Dining & Restaurants", 
              "Shopping & Retail",
              "Transportation & Gas",
              "Utilities & Bills",
              "Entertainment & Fun",
              "Healthcare & Medical",
              "Education & Learning",
              "Travel & Vacations",
              "Subscriptions & Services",
              "Insurance & Protection",
              "Personal Care"
            ].map((category) => (
              <div key={category} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="h-2 w-2 rounded-full bg-purple-400"></div>
                <span className="text-white">{category}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center text-white sm:text-4xl">
            Automatic Expense Tracking in 3 Steps
          </h2>
          
          <div className="mt-12 space-y-8">
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-600 text-white font-bold">1</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Connect Financial Accounts</h3>
                <p className="text-gray-300">Link your bank accounts, credit cards, and payment apps securely with 256-bit encryption.</p>
              </div>
            </div>
            
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-600 text-white font-bold">2</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">AI Categorizes Expenses</h3>
                <p className="text-gray-300">Our AI automatically identifies and categorizes every transaction as it happens, 24/7.</p>
              </div>
            </div>
            
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-600 text-white font-bold">3</div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">Get Insights & Save</h3>
                <p className="text-gray-300">View spending patterns, receive saving recommendations, and take control of your finances.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white/5">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center text-white sm:text-4xl">
            Loved by 50,000+ Expense Trackers
          </h2>
          
          <div className="mt-12 space-y-6">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <p className="text-gray-300 mb-4">"I used to spend hours every month categorizing expenses. Now Core Finance does it automatically. I've saved $200+ monthly just by seeing where my money really goes."</p>
              <p className="text-white font-semibold">- Sarah K., Small Business Owner</p>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <p className="text-gray-300 mb-4">"The AI categorization is incredibly accurate. It even recognizes local stores and categorizes them correctly. Game changer for expense tracking."</p>
              <p className="text-white font-semibold">- Mike R., Freelance Designer</p>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Start Tracking Expenses Automatically
          </h2>
          <p className="mt-4 text-lg text-gray-300">
            Join thousands who've simplified expense tracking with AI. No manual entry required.
          </p>
          <Link href="/auth" className="mt-8 inline-block">
            <Button className="bg-purple-600 hover:bg-purple-500 px-8 py-3 text-lg">
              Start Your Free Expense Tracker
            </Button>
          </Link>
        </div>
      </section>
      </div>
    </>
  )
}
