"use client";

import { FileText, Scale, UserCheck, Shield, CreditCard, Ban, AlertTriangle, Gavel, Mail, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function TermsOfServicePage() {
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll('section[id]');
      const scrollPosition = window.scrollY + 200;

      sections.forEach((section) => {
        const sectionElement = section as HTMLElement;
        const sectionTop = sectionElement.offsetTop;
        const sectionHeight = sectionElement.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          setActiveSection(sectionId || '');
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const tableOfContents = [
    { id: 'acceptance', title: 'Acceptance of Terms', icon: CheckCircle2 },
    { id: 'description', title: 'Description of Service', icon: FileText },
    { id: 'account', title: 'Account Registration', icon: UserCheck },
    { id: 'use-service', title: 'Use of Service', icon: Shield },
    { id: 'financial', title: 'Financial Information', icon: CreditCard },
    { id: 'subscriptions', title: 'Subscriptions & Payments', icon: CreditCard },
    { id: 'intellectual', title: 'Intellectual Property', icon: Gavel },
    { id: 'disclaimers', title: 'Disclaimers', icon: AlertTriangle },
    { id: 'liability', title: 'Limitation of Liability', icon: Ban },
    { id: 'termination', title: 'Termination', icon: XCircle },
    { id: 'contact', title: 'Contact Information', icon: Mail },
  ];

  return (
    <div className="min-h-screen w-screen bg-black text-white relative overflow-hidden">
      {}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="bg-gradient-to-br from-gray-900/90 via-gray-800/95 to-gray-900/90 backdrop-blur-2xl border border-white/30 rounded-2xl p-6 shadow-2xl">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-orange-400" />
                  Contents
                </h3>
                <nav className="space-y-2">
                  {tableOfContents.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => scrollToSection(item.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-all duration-300 flex items-center gap-2 text-sm ${
                          isActive
                            ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-300 border border-orange-500/30'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-orange-400' : 'text-gray-500'}`} />
                        <span>{item.title}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>

          {}
          <div className="lg:col-span-3">
            {}
            <div className="relative w-full">
              {}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-800/50 via-gray-900/70 to-gray-800/50 rounded-3xl blur-3xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 via-purple-500/20 to-orange-500/30 rounded-3xl blur-2xl"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-purple-400/10 rounded-3xl"></div>

              {}
              <div className="relative bg-gradient-to-br from-gray-900/90 via-gray-800/95 to-gray-900/90 backdrop-blur-2xl border border-white/30 rounded-3xl p-8 sm:p-12 lg:p-16 shadow-2xl">
                {}
                <div className="mb-12 text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start gap-4 mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-orange-500/30 to-red-500/30 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20">
                      <Scale className="w-8 h-8 text-orange-400" />
                    </div>
                    <div>
                      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 bg-clip-text text-transparent">
                        Terms of Service
                      </h1>
                      <p className="text-gray-400 text-sm sm:text-base mt-2">
                        Legal agreement governing your use of Core Finance
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/50 rounded-lg border border-white/10">
                    <FileText className="w-4 h-4 text-orange-400" />
                    <span className="text-gray-300 text-sm">
                      <strong>Last Updated:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                </div>

                {}
                <div className="prose prose-invert max-w-none space-y-12 text-gray-300">
                  <section id="acceptance" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-lg flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-blue-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">1. Acceptance of Terms</h2>
                    </div>
                    <div className="bg-blue-500/10 border-l-4 border-blue-500/50 p-4 rounded-r-lg mb-4">
                      <p className="text-blue-200 text-sm m-0">
                        <strong className="text-blue-300">By accessing or using Core Finance</strong>, you agree to be bound by these Terms of Service.
                      </p>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-lg">
                      By accessing or using Core Finance ("the Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not use the Service. These Terms apply to all users of the Service, including without limitation users who are browsers, vendors, customers, merchants, and contributors of content.
                    </p>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="description" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-purple-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">2. Description of Service</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4 text-lg">
                      Core Finance is a financial management application that provides:
                    </p>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        'Bank account connection via Plaid',
                        'Budget creation and tracking',
                        'Financial goal setting and monitoring',
                        'AI-powered financial insights',
                        'Spending analysis and categorization',
                        'Subscription-based premium features',
                      ].map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10">
                          <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-300">{feature}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="account" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500/30 to-emerald-500/30 rounded-lg flex items-center justify-center">
                        <UserCheck className="w-5 h-5 text-green-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">3. Account Registration</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4 text-lg">
                      To use certain features of the Service, you must register for an account. You agree to:
                    </p>
                    <div className="space-y-3">
                      {[
                        'Provide accurate, current, and complete information during registration',
                        'Maintain and update your account information to keep it accurate',
                        'Maintain the security of your account credentials',
                        'Accept responsibility for all activities that occur under your account',
                        'Notify us immediately of any unauthorized use of your account',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10">
                          <CheckCircle2 className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-300">{item}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="use-service" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-500/30 to-pink-500/30 rounded-lg flex items-center justify-center">
                        <Shield className="w-5 h-5 text-red-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">4. Use of Service</h2>
                    </div>
                    
                    <h3 className="text-xl sm:text-2xl font-semibold text-orange-300 mt-6 mb-3">4.1 Permitted Use</h3>
                    <p className="text-gray-300 leading-relaxed mb-4">
                      You may use the Service only for lawful purposes and in accordance with these Terms. You agree not to:
                    </p>
                    <div className="grid md:grid-cols-2 gap-3 mb-6">
                      {[
                        'Violate any applicable law or regulation',
                        'Gain unauthorized access to the Service',
                        'Interfere with or disrupt the Service',
                        'Use automated systems without authorization',
                        'Reverse engineer or decompile the Service',
                        'Transmit malicious code or harmful content',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-gradient-to-br from-red-500/10 to-orange-500/10 p-3 rounded-lg border border-red-500/20">
                          <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-300 text-sm">{item}</p>
                        </div>
                      ))}
                    </div>

                    <h3 className="text-xl sm:text-2xl font-semibold text-orange-300 mt-6 mb-3">4.2 Rate Limiting</h3>
                    <div className="bg-yellow-500/10 border-l-4 border-yellow-500/50 p-4 rounded-r-lg">
                      <p className="text-yellow-200 text-sm m-0">
                        <strong className="text-yellow-300">Rate Limiting:</strong> We implement rate limiting to ensure fair use. Excessive requests may result in temporary or permanent suspension.
                      </p>
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="financial" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500/30 to-blue-500/30 rounded-lg flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-indigo-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">5. Financial Information</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4 text-lg">
                      By connecting your bank accounts through Plaid, you authorize us to:
                    </p>
                    <div className="space-y-3 mb-4">
                      {[
                        'Access your account information and transaction data',
                        'Store and process your financial data to provide the Service',
                        'Use your data to generate insights and recommendations',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10">
                          <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-300">{item}</p>
                        </div>
                      ))}
                    </div>
                    <div className="bg-orange-500/10 border-l-4 border-orange-500/50 p-4 rounded-r-lg">
                      <p className="text-orange-200 text-sm m-0">
                        <strong className="text-orange-300">Your Responsibility:</strong> You are responsible for ensuring you have the right to authorize us to access your financial accounts.
                      </p>
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="subscriptions" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-yellow-500/30 to-orange-500/30 rounded-lg flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-yellow-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">6. Subscriptions and Payments</h2>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-5 rounded-xl border border-white/10">
                        <h3 className="text-lg font-semibold text-orange-300 mb-2">Subscription Plans</h3>
                        <p className="text-gray-300 text-sm">Free and Premium plans with different features. Premium fees billed monthly in advance.</p>
                      </div>
                      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-5 rounded-xl border border-white/10">
                        <h3 className="text-lg font-semibold text-orange-300 mb-2">Payment Processing</h3>
                        <p className="text-gray-300 text-sm">Processed through Stripe. We reserve the right to change fees with 30 days' notice.</p>
                      </div>
                      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-5 rounded-xl border border-white/10">
                        <h3 className="text-lg font-semibold text-orange-300 mb-2">Cancellation</h3>
                        <p className="text-gray-300 text-sm">Cancel anytime. Takes effect at end of billing period. No refunds for partial periods.</p>
                      </div>
                      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-5 rounded-xl border border-white/10">
                        <h3 className="text-lg font-semibold text-orange-300 mb-2">Refunds</h3>
                        <p className="text-gray-300 text-sm">Provided at our discretion. Contact us within 30 days of charge if you believe you're entitled.</p>
                      </div>
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="intellectual" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-lg flex items-center justify-center">
                        <Gavel className="w-5 h-5 text-purple-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">7. Intellectual Property</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-lg">
                      The Service and its original content, features, and functionality are owned by Core Finance and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws. You may not copy, modify, distribute, sell, or lease any part of the Service without our prior written consent.
                    </p>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="disclaimers" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-500/30 to-orange-500/30 rounded-lg flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-red-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">8. Disclaimers</h2>
                    </div>
                    <div className="bg-red-500/10 border-l-4 border-red-500/50 p-4 rounded-r-lg mb-4">
                      <p className="text-red-200 text-sm m-0">
                        <strong className="text-red-300">Important:</strong> THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND.
                      </p>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4">
                      We disclaim all warranties, including but not limited to:
                    </p>
                    <div className="space-y-3 mb-4">
                      {[
                        'Warranties of merchantability, fitness for a particular purpose, and non-infringement',
                        'Accuracy, reliability, or completeness of information provided',
                        'Uninterrupted or error-free operation of the Service',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10">
                          <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-300">{item}</p>
                        </div>
                      ))}
                    </div>
                    <div className="bg-yellow-500/10 border-l-4 border-yellow-500/50 p-4 rounded-r-lg">
                      <p className="text-yellow-200 text-sm m-0">
                        <strong className="text-yellow-300">Not Financial Advice:</strong> We do not provide financial, investment, or tax advice. The Service is for informational purposes only.
                      </p>
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="liability" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-500/30 to-gray-600/30 rounded-lg flex items-center justify-center">
                        <Ban className="w-5 h-5 text-gray-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">9. Limitation of Liability</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4 text-lg">
                      TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO:
                    </p>
                    <div className="space-y-3 mb-4">
                      {[
                        'Loss of profits, data, or business opportunities',
                        'Financial losses resulting from use of the Service',
                        'Errors or omissions in financial data',
                        'Unauthorized access to your accounts',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-gradient-to-br from-red-500/10 to-orange-500/10 p-4 rounded-xl border border-red-500/20">
                          <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-300">{item}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-gray-300 leading-relaxed">
                      Our total liability for any claims arising from or related to the Service shall not exceed the amount you paid us in the 12 months preceding the claim.
                    </p>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="termination" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-500/30 to-pink-500/30 rounded-lg flex items-center justify-center">
                        <XCircle className="w-5 h-5 text-red-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">10. Termination</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4 text-lg">
                      We may terminate or suspend your account and access to the Service immediately, without prior notice, for any reason, including if you breach these Terms. Upon termination:
                    </p>
                    <div className="space-y-3">
                      {[
                        'Your right to use the Service will immediately cease',
                        'We may delete your account and data',
                        'All provisions that by their nature should survive termination will survive',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10">
                          <XCircle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-300">{item}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="contact" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-orange-500/30 to-red-500/30 rounded-lg flex items-center justify-center">
                        <Mail className="w-5 h-5 text-orange-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">11. Contact Information</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4 text-lg">
                      If you have any questions about these Terms, please contact us:
                    </p>
                    <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-white/20 p-6 rounded-xl">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-orange-400" />
                          <div>
                            <p className="text-gray-300 leading-relaxed">
                              <strong className="text-white">Email:</strong>{' '}
                              <a href="mailto:legal@usecorefinance.com" className="text-orange-400 hover:text-orange-300 underline transition-colors font-semibold">
                                legal@usecorefinance.com
                              </a>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <FileText className="w-5 h-5 text-orange-400 mt-0.5" />
                          <div>
                            <p className="text-gray-300 leading-relaxed">
                              <strong className="text-white">Address:</strong> Core Finance<br />
                              [Your Business Address]
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section className="space-y-4 mt-12 pt-8 border-t border-gray-700/50">
                    <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20 p-6 rounded-xl">
                      <p className="text-gray-300 leading-relaxed text-center">
                        By using Core Finance, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
                      </p>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
