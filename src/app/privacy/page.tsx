"use client";

import { Shield, Lock, Eye, Database, FileText, Users, Mail, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function PrivacyPolicyPage() {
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
    handleScroll(); // Initial check

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const tableOfContents = [
    { id: 'introduction', title: 'Introduction', icon: FileText },
    { id: 'information-collect', title: 'Information We Collect', icon: Database },
    { id: 'how-we-use', title: 'How We Use Your Information', icon: Eye },
    { id: 'third-party', title: 'Third-Party Services', icon: Users },
    { id: 'data-security', title: 'Data Security', icon: Shield },
    { id: 'data-retention', title: 'Data Retention', icon: Lock },
    { id: 'your-rights', title: 'Your Rights', icon: CheckCircle2 },
    { id: 'children-privacy', title: "Children's Privacy", icon: AlertCircle },
    { id: 'changes', title: 'Changes to Policy', icon: ArrowRight },
    { id: 'contact', title: 'Contact Us', icon: Mail },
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
                  <FileText className="w-5 h-5 text-orange-400" />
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
                      <Shield className="w-8 h-8 text-orange-400" />
                    </div>
                    <div>
                      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 bg-clip-text text-transparent">
                        Privacy Policy
                      </h1>
                      <p className="text-gray-400 text-sm sm:text-base mt-2">
                        Your privacy and data security are our top priorities
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/50 rounded-lg border border-white/10">
                    <Lock className="w-4 h-4 text-orange-400" />
                    <span className="text-gray-300 text-sm">
                      <strong>Last Updated:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                </div>

                {}
                <div className="prose prose-invert max-w-none space-y-12 text-gray-300">
                  <section id="introduction" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">1. Introduction</h2>
                    </div>
                    <div className="bg-blue-500/10 border-l-4 border-blue-500/50 p-4 rounded-r-lg mb-4">
                      <p className="text-blue-200 text-sm m-0">
                        <strong className="text-blue-300">Welcome to Core Finance</strong> - We are committed to protecting your privacy and ensuring the security of your personal and financial information.
                      </p>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-lg">
                      This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our financial management application. By using our service, you agree to the collection and use of information in accordance with this policy.
                    </p>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="information-collect" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-lg flex items-center justify-center">
                        <Database className="w-5 h-5 text-purple-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">2. Information We Collect</h2>
                    </div>
                    
                    <div className="grid md:grid-cols-3 gap-4 mb-6">
                      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10 hover:border-orange-500/30 transition-all">
                        <h3 className="text-lg font-semibold text-orange-300 mb-2 flex items-center gap-2">
                          <Users className="w-5 h-5" />
                          Personal Info
                        </h3>
                        <p className="text-gray-400 text-sm">Name, email, contact details, and profile information</p>
                      </div>
                      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10 hover:border-orange-500/30 transition-all">
                        <h3 className="text-lg font-semibold text-orange-300 mb-2 flex items-center gap-2">
                          <Database className="w-5 h-5" />
                          Financial Data
                        </h3>
                        <p className="text-gray-400 text-sm">Account balances, transactions, and spending patterns</p>
                      </div>
                      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10 hover:border-orange-500/30 transition-all">
                        <h3 className="text-lg font-semibold text-orange-300 mb-2 flex items-center gap-2">
                          <Eye className="w-5 h-5" />
                          Usage Data
                        </h3>
                        <p className="text-gray-400 text-sm">Device info, browser type, and usage patterns</p>
                      </div>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-semibold text-orange-300 mt-6 mb-3">2.1 Personal Information</h3>
                    <p className="text-gray-300 leading-relaxed">
                      We collect information that you provide directly to us, including:
                    </p>
                    <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4 leading-relaxed">
                      <li>Name, email address, and contact information</li>
                      <li>Account credentials and authentication information</li>
                      <li>Profile information (location, income range, financial goals)</li>
                      <li>Payment information for subscription services</li>
                    </ul>

                    <h3 className="text-xl sm:text-2xl font-semibold text-orange-300 mt-6 mb-3">2.2 Financial Information</h3>
                    <p className="text-gray-300 leading-relaxed">
                      Through our integration with Plaid, we collect financial data from your connected bank accounts, including:
                    </p>
                    <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4 leading-relaxed">
                      <li>Account balances and transaction history</li>
                      <li>Account numbers and routing information (encrypted)</li>
                      <li>Transaction details (amounts, dates, merchants, categories)</li>
                      <li>Budget and spending information</li>
                    </ul>

                    <h3 className="text-xl sm:text-2xl font-semibold text-orange-300 mt-6 mb-3">2.3 Usage Information</h3>
                    <p className="text-gray-300 leading-relaxed">
                      We automatically collect information about how you use our service, including:
                    </p>
                    <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4 leading-relaxed">
                      <li>Device information and IP address</li>
                      <li>Browser type and operating system</li>
                      <li>Usage patterns and feature interactions</li>
                      <li>Error logs and performance data</li>
                    </ul>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="how-we-use" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500/30 to-emerald-500/30 rounded-lg flex items-center justify-center">
                        <Eye className="w-5 h-5 text-green-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">3. How We Use Your Information</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-lg mb-4">
                      We use the collected information for the following purposes:
                    </p>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { title: 'Service Provision', desc: 'Provide, maintain, and improve our financial management services' },
                        { title: 'AI-Powered Insights', desc: 'Generate personalized budget recommendations using OpenAI' },
                        { title: 'Transaction Processing', desc: 'Sync and categorize your transactions automatically' },
                        { title: 'Account Management', desc: 'Manage your account, process payments, and provide support' },
                        { title: 'Security', desc: 'Detect and prevent fraud, abuse, and security threats' },
                        { title: 'Communication', desc: 'Send important updates and notifications (with your consent)' },
                      ].map((item, idx) => (
                        <div key={idx} className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10 hover:border-orange-500/30 transition-all">
                          <h4 className="text-orange-300 font-semibold mb-2">{item.title}</h4>
                          <p className="text-gray-400 text-sm">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="third-party" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-yellow-500/30 to-orange-500/30 rounded-lg flex items-center justify-center">
                        <Users className="w-5 h-5 text-yellow-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">4. Third-Party Services</h2>
                    </div>
                    
                    <div className="space-y-4">
                      {[
                        { name: 'Plaid', desc: 'Securely connect your bank accounts. We do not store your bank credentials directly.', icon: Database },
                        { name: 'OpenAI', desc: 'AI-powered financial insights. Data is anonymized and used solely for recommendations.', icon: Eye },
                        { name: 'Stripe', desc: 'Process subscription payments. Payment information is handled directly by Stripe.', icon: Lock },
                        { name: 'Supabase', desc: 'Database storage and authentication. Your data is encrypted at rest.', icon: Shield },
                      ].map((service, idx) => {
                        const Icon = service.icon;
                        return (
                          <div key={idx} className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-5 rounded-xl border border-white/10 hover:border-orange-500/30 transition-all">
                            <div className="flex items-start gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Icon className="w-6 h-6 text-orange-400" />
                              </div>
                              <div>
                                <h3 className="text-xl font-semibold text-orange-300 mb-2">{service.name}</h3>
                                <p className="text-gray-300 leading-relaxed">{service.desc}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="data-security" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-500/30 to-pink-500/30 rounded-lg flex items-center justify-center">
                        <Shield className="w-5 h-5 text-red-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">5. Data Security</h2>
                    </div>
                    <div className="bg-green-500/10 border-l-4 border-green-500/50 p-4 rounded-r-lg mb-4">
                      <p className="text-green-200 text-sm m-0 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5" />
                        <strong className="text-green-300">Industry-Standard Security:</strong> We implement multiple layers of protection for your data.
                      </p>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4">
                      We implement industry-standard security measures to protect your information:
                    </p>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        'Encryption of data in transit (TLS/SSL) and at rest',
                        'Secure authentication and authorization',
                        'Regular security audits and vulnerability assessments',
                        'Access controls and role-based permissions',
                        'Secure API endpoints with rate limiting',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                          <p className="text-gray-300">{item}</p>
                        </div>
                      ))}
                    </div>
                    <div className="bg-yellow-500/10 border-l-4 border-yellow-500/50 p-4 rounded-r-lg mt-4">
                      <p className="text-yellow-200 text-sm m-0">
                        <strong className="text-yellow-300">Note:</strong> While we strive to use commercially acceptable means to protect your information, no method of transmission over the Internet is 100% secure.
                      </p>
                    </div>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="data-retention" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500/30 to-blue-500/30 rounded-lg flex items-center justify-center">
                        <Lock className="w-5 h-5 text-indigo-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">6. Data Retention</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-lg">
                      We retain your personal and financial information for as long as your account is active or as needed to provide our services. You may request deletion of your data at any time by contacting us or deleting your account. We will delete your data within 30 days of your request, except where we are required to retain it for legal or regulatory purposes.
                    </p>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="your-rights" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-500/30 to-green-500/30 rounded-lg flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">7. Your Rights</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4">
                      Depending on your location, you may have the following rights regarding your personal information:
                    </p>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { right: 'Access', desc: 'Request access to your personal data' },
                        { right: 'Correction', desc: 'Request correction of inaccurate data' },
                        { right: 'Deletion', desc: 'Request deletion of your data' },
                        { right: 'Portability', desc: 'Request a copy of your data in a portable format' },
                        { right: 'Opt-Out', desc: 'Opt out of marketing communications' },
                        { right: 'Withdraw Consent', desc: 'Withdraw consent for data processing' },
                      ].map((item, idx) => (
                        <div key={idx} className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-4 rounded-xl border border-white/10">
                          <h4 className="text-orange-300 font-semibold mb-1">{item.right}</h4>
                          <p className="text-gray-400 text-sm">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-gray-300 mt-6 leading-relaxed">
                      To exercise these rights, please contact us at <a href="mailto:privacy@usecorefinance.com" className="text-orange-400 hover:text-orange-300 underline transition-colors font-semibold">privacy@usecorefinance.com</a>.
                    </p>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="children-privacy" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-pink-500/30 to-red-500/30 rounded-lg flex items-center justify-center">
                        <AlertCircle className="w-5 h-5 text-pink-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">8. Children's Privacy</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-lg">
                      Our service is not intended for individuals under the age of 18. We do not knowingly collect personal information from children. If you believe we have collected information from a child, please contact us immediately.
                    </p>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="changes" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/30 to-blue-500/30 rounded-lg flex items-center justify-center">
                        <ArrowRight className="w-5 h-5 text-cyan-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">9. Changes to This Privacy Policy</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-lg">
                      We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. We encourage you to review this Privacy Policy periodically.
                    </p>
                  </section>

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>

                  <section id="contact" className="space-y-4 scroll-mt-24">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-orange-500/30 to-red-500/30 rounded-lg flex items-center justify-center">
                        <Mail className="w-5 h-5 text-orange-400" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-orange-400 m-0">10. Contact Us</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed mb-4 text-lg">
                      If you have any questions about this Privacy Policy or our data practices, please contact us:
                    </p>
                    <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-white/20 p-6 rounded-xl">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-orange-400" />
                          <div>
                            <p className="text-gray-300 leading-relaxed">
                              <strong className="text-white">Email:</strong>{' '}
                              <a href="mailto:privacy@usecorefinance.com" className="text-orange-400 hover:text-orange-300 underline transition-colors font-semibold">
                                privacy@usecorefinance.com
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
                        By using Core Finance, you acknowledge that you have read and understood this Privacy Policy and agree to the collection and use of your information as described herein.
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
