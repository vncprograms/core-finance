"use client";

import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

const faqs = [
  {
    question: "Is Core Finance really free to use?",
    answer: "Yes! Core Finance offers a comprehensive free plan with budget tracking, expense monitoring, and basic financial insights. You can connect unlimited accounts, track spending automatically, and get AI-powered budget recommendations without paying anything. Premium features like advanced analytics and priority support are available for $9.99/month."
  },
  {
    question: "How secure is my financial data?",
    answer: "Core Finance uses bank-level 256-bit encryption and read-only API access. We never store your banking credentials, and your data is encrypted both in transit and at rest. We're SOC 2 Type II certified and comply with GDPR and CCPA regulations. Your financial information is safer with us than with most banking apps."
  },
  {
    question: "Which banks and financial institutions can I connect?",
    answer: "Core Finance supports over 10,000 financial institutions including major banks (Chase, Bank of America, Wells Fargo), credit unions, credit card companies (American Express, Discover), investment accounts (Fidelity, Vanguard), loan providers, and digital payment platforms (PayPal, Venmo). If your bank isn't supported, we'll add it within 30 days."
  },
  {
    question: "How does the AI budgeting work?",
    answer: "Our AI analyzes your spending patterns, income, and financial goals to automatically create personalized budgets. It learns from your behavior, identifies spending trends, and provides recommendations to help you save more and build wealth faster. The AI adapts to life changes like salary increases, new expenses, or financial goals."
  },
  {
    question: "Can I use Core Finance for my business expenses?",
    answer: "Absolutely! Core Finance is perfect for freelancers, small business owners, and contractors. You can automatically categorize business expenses, separate personal and business spending, export expense reports for tax purposes, and track business income and expenses in one dashboard."
  },
  {
    question: "How is Core Finance different from Mint or YNAB?",
    answer: "Core Finance combines the best of both worlds: the automation of Mint with the powerful budgeting of YNAB, but with modern AI capabilities. Unlike manual budgeting apps, our AI automatically categorizes transactions and adjusts budgets. Unlike older apps, we have a modern interface, better mobile experience, and focus on wealth building, not just tracking."
  },
  {
    question: "Does Core Finance help with tax preparation?",
    answer: "Yes! Core Finance automatically categorizes tax-deductible expenses, tracks business expenses, and provides year-end expense reports. You can export categorized transaction data for your accountant or tax software, making tax preparation much simpler and potentially maximizing your deductions."
  },
  {
    question: "Can my spouse/partner and I use Core Finance together?",
    answer: "Core Finance supports joint financial management. You can share access to budgets, track shared expenses, set joint financial goals, and get combined spending insights. Perfect for couples managing finances together or families teaching financial literacy."
  }
];

export function SEOFAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="relative z-10 px-4 py-20 sm:px-6 lg:px-8 bg-white/[0.03] border-t border-white/[0.06]">
      <div className="mx-auto max-w-4xl">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-center text-white sm:text-4xl mb-4"
        >
          Frequently Asked Questions
        </motion.h2>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true }}
          className="text-center text-white/60 mb-12"
        >
          Everything you need to know about Core Finance
        </motion.p>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              viewport={{ once: true }}
              className="rounded-xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-sm overflow-hidden transition-colors hover:border-white/[0.12] hover:bg-white/[0.06]"
            >
              <button
                type="button"
                onClick={() => toggleFAQ(index)}
                className="w-full px-5 py-4 sm:px-6 text-left flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030712] rounded-xl"
              >
                <h3 className="text-base sm:text-lg font-semibold text-white pr-2">
                  {faq.question}
                </h3>
                <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center text-white/70">
                  {openIndex === index ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>
              
              {openIndex === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="px-5 pb-4 sm:px-6 border-t border-white/[0.06]"
                >
                  <p className="pt-4 text-white/70 leading-relaxed text-sm sm:text-base">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <p className="text-white/50 mb-3 text-sm sm:text-base">
            Still have questions? We're here to help.
          </p>
          <a 
            href="/contact" 
            className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium transition-colors text-sm sm:text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030712] rounded-md"
          >
            Contact Support →
          </a>
        </motion.div>
      </div>
    </section>
  );
}
