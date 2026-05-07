"use client";

import { useEffect } from 'react';

interface SEOStructuredDataProps {
  type?: 'home' | 'pricing' | 'features' | 'blog';
  data?: any;
}

export function SEOStructuredData({ type = 'home', data }: SEOStructuredDataProps) {
  useEffect(() => {
    const existingScripts = document.querySelectorAll('script[data-structured-data]');
    existingScripts.forEach(script => script.remove());

    let structuredData: any = {};

    switch (type) {
      case 'home':
        structuredData = {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "Core Finance",
          "description": "AI-powered personal finance and budgeting app with automatic expense tracking, net worth monitoring, and personalized financial insights.",
          "url": "https://www.corefinance.com",
          "applicationCategory": "FinanceApplication",
          "operatingSystem": "Web",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD",
            "description": "Free personal finance app with premium features available"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.8",
            "reviewCount": "2847",
            "bestRating": "5",
            "worstRating": "1"
          },
          "author": {
            "@type": "Organization",
            "name": "Core Finance",
            "url": "https://www.corefinance.com"
          },
          "publisher": {
            "@type": "Organization",
            "name": "Core Finance",
            "url": "https://www.corefinance.com"
          },
          "featureList": [
            "AI-powered budget tracking",
            "Automatic expense categorization",
            "Net worth monitoring",
            "Investment tracking",
            "Financial goal setting",
            "Bank-level security",
            "Multi-account aggregation"
          ],
          "screenshot": "https://www.corefinance.com/screenshots/dashboard.png",
          "softwareVersion": "2.0",
          "datePublished": "2024-01-15",
          "dateModified": new Date().toISOString().split('T')[0]
        };
        break;

      case 'pricing':
        structuredData = {
          "@context": "https://schema.org",
          "@type": "OfferCatalog",
          "name": "Core Finance Pricing Plans",
          "itemListElement": [
            {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": "Core Finance Free",
                "description": "Free personal finance management with basic budgeting and tracking features"
              },
              "price": "0",
              "priceCurrency": "USD",
              "availability": "https://schema.org/InStock"
            },
            {
              "@type": "Offer", 
              "itemOffered": {
                "@type": "Service",
                "name": "Core Finance Premium",
                "description": "Advanced AI-powered insights, unlimited accounts, and priority support"
              },
              "price": "9.99",
              "priceCurrency": "USD",
              "billingDuration": "P1M",
              "availability": "https://schema.org/InStock"
            }
          ]
        };
        break;

      case 'features':
        structuredData = {
          "@context": "https://schema.org",
          "@type": "Service",
          "name": "Core Finance Features",
          "description": "Comprehensive personal finance management tools",
          "provider": {
            "@type": "Organization",
            "name": "Core Finance",
            "url": "https://www.corefinance.com"
          },
          "serviceType": "Financial Management",
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Financial Management Features",
            "itemListElement": [
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "AI Budget Tracking",
                  "description": "Automatic budget creation and tracking powered by artificial intelligence"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service", 
                  "name": "Expense Categorization",
                  "description": "Automatic categorization of expenses from connected bank accounts"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "Net Worth Tracking",
                  "description": "Real-time monitoring of assets, liabilities, and net worth"
                }
              }
            ]
          }
        };
        break;

      case 'blog':
        structuredData = {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "headline": data?.title || "Financial Insights and Tips",
          "description": data?.description || "Learn about personal finance, budgeting, and wealth building with Core Finance",
          "image": data?.image || "https://www.corefinance.com/blog-default.jpg",
          "author": {
            "@type": "Organization",
            "name": "Core Finance Team"
          },
          "publisher": {
            "@type": "Organization",
            "name": "Core Finance",
            "logo": {
              "@type": "ImageObject",
              "url": "https://www.corefinance.com/logo.png"
            }
          },
          "datePublished": data?.datePublished || new Date().toISOString(),
          "dateModified": data?.dateModified || new Date().toISOString()
        };
        break;
    }

    if (type === 'home') {
      const faqData = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Is Core Finance free to use?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes! Core Finance offers a comprehensive free plan with budget tracking, expense monitoring, and basic financial insights. Premium features are available for $9.99/month."
            }
          },
          {
            "@type": "Question",
            "name": "How secure is my financial data?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Core Finance uses bank-level 256-bit encryption and read-only API access. We never store your banking credentials and your data is encrypted both in transit and at rest."
            }
          },
          {
            "@type": "Question",
            "name": "Which banks and financial institutions can I connect?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Core Finance supports over 10,000 financial institutions including major banks, credit unions, credit card companies, investment accounts, and loan providers."
            }
          },
          {
            "@type": "Question",
            "name": "How does the AI budgeting work?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Our AI analyzes your spending patterns, income, and financial goals to automatically create personalized budgets. It learns from your behavior and provides recommendations to help you save more and build wealth faster."
            }
          }
        ]
      };

      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-structured-data', 'main');
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);

      const faqScript = document.createElement('script');
      faqScript.type = 'application/ld+json';
      faqScript.setAttribute('data-structured-data', 'faq');
      faqScript.textContent = JSON.stringify(faqData);
      document.head.appendChild(faqScript);
    } else {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-structured-data', 'main');
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [type, data]);

  return null; // This component doesn't render anything
}
