'use client';

import { useState } from 'react';
import { EnvelopeIcon, DocumentTextIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

export default function LandingPage() {
  const [showCookieBanner, setShowCookieBanner] = useState(true);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {}
      <header className="flex items-center justify-between px-6 py-6">
        <div className="flex items-center space-x-2">
          <h1 className="text-2xl font-bold text-white">LORAH</h1>
          <span className="bg-gray-800 text-white text-sm px-3 py-1 rounded-full border border-gray-600">
            PRO
          </span>
        </div>
        
        <nav className="hidden md:flex items-center space-x-8">
          <a href="#features" className="text-white hover:text-gray-300 transition-colors">
            Features
          </a>
          <a href="#pricing" className="text-white hover:text-gray-300 transition-colors">
            Pricing
          </a>
        </nav>
        
        <button className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg transition-colors">
          Sign In
        </button>
      </header>

      {}
      <main className="px-6 py-12">
        {}
        <section id="features" className="max-w-6xl mx-auto mb-16">
          <div className="grid md:grid-cols-3 gap-8">
            {}
            <div className="bg-gray-800 rounded-xl p-8 hover:bg-gray-750 transition-colors">
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mb-6">
                <EnvelopeIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Client Communication</h3>
              <p className="text-gray-400 leading-relaxed">
                Centralized messaging and automated responses so no client inquiry falls through the cracks.
              </p>
            </div>

            {}
            <div className="relative rounded-xl p-8 overflow-hidden">
              {}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-red-500 to-purple-600 opacity-20"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-orange-400/30 to-purple-500/30"></div>
              
              {}
              <div className="relative z-10">
                <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center mb-6">
                  <DocumentTextIcon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-4">Legal Protection</h3>
                <p className="text-white leading-relaxed mb-4">
                  Professional contracts that set clear expectations and protect your business.
                </p>
                {}
                <div className="h-0.5 bg-gradient-to-r from-orange-500 to-purple-500"></div>
              </div>
            </div>

            {}
            <div className="bg-gray-800 rounded-xl p-8 hover:bg-gray-750 transition-colors">
              <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center mb-6">
                <CurrencyDollarIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Fast Payments</h3>
              <p className="text-gray-400 leading-relaxed">
                Professional invoices with automated reminders and seamless payment options.
              </p>
            </div>
          </div>
        </section>

        {}
        <section id="pricing" className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Simple Pricing for Growing Businesses
          </h2>
          <p className="text-xl text-gray-400 mb-12">
            Choose the plan that works best for your photography business.
          </p>
          
          {}
          <div className="grid md:grid-cols-3 gap-8 mt-16">
            {}
            <div className="bg-gray-800 rounded-xl p-8">
              <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center mx-auto mb-6">
                <CurrencyDollarIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Basic Plan</h3>
              <p className="text-gray-400">Essential features for getting started</p>
            </div>
            
            <div className="bg-gray-800 rounded-xl p-8">
              <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center mx-auto mb-6">
                <CurrencyDollarIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Pro Plan</h3>
              <p className="text-gray-400">Advanced features for growing businesses</p>
            </div>
            
            <div className="bg-gray-800 rounded-xl p-8">
              <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center mx-auto mb-6">
                <CurrencyDollarIcon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Enterprise</h3>
              <p className="text-gray-400">Full suite for established businesses</p>
            </div>
          </div>
        </section>
      </main>

      {}
      {showCookieBanner && (
        <div className="fixed bottom-4 right-4 bg-gray-800 text-white px-6 py-4 rounded-lg shadow-lg border border-gray-600 max-w-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm">We use cookies to improve your experience.</p>
            <button
              onClick={() => setShowCookieBanner(false)}
              className="ml-4 text-gray-400 hover:text-white transition-colors"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
