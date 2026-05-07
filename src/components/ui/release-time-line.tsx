"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Package,
  Calendar,
  Sparkles,
  Zap,
  CreditCard,
  PiggyBank,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button-cva";

export type TimeLine_01Entry = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  description: string;
  items?: string[];
  image?: string;
  button?: {
    url: string;
    text: string;
  };
};

export interface TimeLine_01Props {
  title?: string;
  description?: string;
  entries?: TimeLine_01Entry[];
  className?: string;
}

export const coreFinanceReleaseEntries: TimeLine_01Entry[] = [
  {
    icon: CreditCard,
    title: "Bank connections & transactions",
    subtitle: "Live • 10,000+ banks",
    description:
      "Connect your accounts securely with Plaid. Transactions sync automatically so you always have an up-to-date view of spending and income.",
    items: [
      "Plaid-powered bank linking (US)",
      "Automatic transaction categorization",
      "Multi-account balance overview",
      "Secure sync with refresh support",
    ],
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80",
    button: {
      url: "/accounts",
      text: "Connect accounts",
    },
  },
  {
    icon: PiggyBank,
    title: "AI-powered budgeting",
    subtitle: "Live",
    description:
      "Set category budgets, get alerts, and use location-aware suggestions. Rollover and intelligence panels help you stay on track.",
    items: [
      "Category budgets with spend tracking",
      "Budget alerts and rollover",
      "Location-aware budget insights",
      "AI budget analysis and recommendations",
    ],
    image:
      "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&q=80",
    button: {
      url: "/budget",
      text: "Open Budget",
    },
  },
  {
    icon: BarChart3,
    title: "Insights & analytics",
    subtitle: "Live",
    description:
      "Dashboard KPIs, spending by category, and actionable insights. Understand where your money goes and how to improve.",
    items: [
      "Spending and income trends",
      "Category breakdowns and comparisons",
      "Actionable insights and recommendations",
      "Financial health context",
    ],
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
    button: {
      url: "/insights",
      text: "View insights",
    },
  },
  {
    icon: Sparkles,
    title: "Core AI (NOVA)",
    subtitle: "Live",
    description:
      "Chat with your financial copilot. Get budget suggestions, spending analysis, and answers powered by your real data.",
    items: [
      "Context-aware answers from your transactions and budgets",
      "Quick actions: create budget, analyze spending, save more",
      "Markdown-formatted responses and recommendations",
    ],
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80",
    button: {
      url: "/",
      text: "Try Core AI",
    },
  },
  {
    icon: Calendar,
    title: "Bills & recurring",
    subtitle: "Live",
    description:
      "Detect and track recurring bills. Never miss a due date and see upcoming cash flow at a glance.",
    items: [
      "Recurring bill detection from transactions",
      "Bills list with due dates",
      "Integration with budget and calendar context",
    ],
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    button: {
      url: "/bills",
      text: "View bills",
    },
  },
];

export default function TimeLine_01({
  title = "Core Finance features",
  description = "What you can do with Core Finance — connect accounts, budget with AI, track spending, and get personalized insights.",
  entries = coreFinanceReleaseEntries,
}: TimeLine_01Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sentinelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const setItemRef = (el: HTMLDivElement | null, i: number) => {
    itemRefs.current[i] = el;
  };
  const setSentinelRef = (el: HTMLDivElement | null, i: number) => {
    sentinelRefs.current[i] = el;
  };

  useEffect(() => {
    if (!sentinelRefs.current.length) return;

    let frame = 0;
    const updateActiveByProximity = () => {
      frame = requestAnimationFrame(updateActiveByProximity);
      const centerY = window.innerHeight / 3;
      let bestIndex = 0;
      let bestDist = Infinity;
      sentinelRefs.current.forEach((node, i) => {
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        const dist = Math.abs(mid - centerY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIndex = i;
        }
      });
      if (bestIndex !== activeIndex) setActiveIndex(bestIndex);
    };

    frame = requestAnimationFrame(updateActiveByProximity);
    return () => cancelAnimationFrame(frame);
  }, [activeIndex]);

  useEffect(() => {
    setActiveIndex(0);
  }, []);

  return (
    <section className="py-32">
      <div className="container">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-5xl text-foreground">
            {title}
          </h1>
          <p className="mb-6 text-base text-muted-foreground md:text-lg">
            {description}
          </p>
        </div>

        <div className="mx-auto mt-16 max-w-3xl space-y-16 md:mt-24 md:space-y-24">
          {entries.map((entry, index) => {
            const isActive = index === activeIndex;

            return (
              <div
                key={index}
                className="relative flex flex-col gap-4 md:flex-row md:gap-16"
                ref={(el) => setItemRef(el, index)}
                aria-current={isActive ? "true" : "false"}
              >
                <div className="top-8 flex h-min w-64 shrink-0 items-center gap-4 md:sticky">
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-lg p-2 ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <entry.icon className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {entry.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {entry.subtitle}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  ref={(el) => setSentinelRef(el, index)}
                  aria-hidden
                  className="absolute -top-24 left-0 h-12 w-12 opacity-0"
                />

                <article
                  className={
                    "flex flex-col rounded-2xl border p-3 transition-all duration-300 " +
                    (isActive
                      ? "border-gray-50 bg-gray-50 shadow-lg dark:border-gray-800 dark:bg-black"
                      : "border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-black")
                  }
                >
                  {entry.image && (
                    <img
                      src={entry.image}
                      alt={`${entry.title} visual`}
                      className="mb-4 h-72 w-full rounded-lg object-cover"
                      loading="lazy"
                    />
                  )}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h2
                        className={
                          "text-md font-medium leading-tight tracking-tight transition-colors duration-200 md:text-lg " +
                          (isActive
                            ? "text-foreground"
                            : "text-foreground/70")
                        }
                      >
                        {entry.title}
                      </h2>
                      <p
                        className={
                          "text-xs leading-relaxed transition-all duration-300 md:text-sm " +
                          (isActive
                            ? "line-clamp-none text-muted-foreground"
                            : "line-clamp-2 text-muted-foreground/80")
                        }
                      >
                        {entry.description}
                      </p>
                    </div>

                    <div
                      aria-hidden={!isActive}
                      className={
                        "grid transition-all duration-500 ease-out " +
                        (isActive
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0")
                      }
                    >
                      <div className="overflow-hidden">
                        <div className="space-y-4 pt-2">
                          {entry.items && entry.items.length > 0 && (
                            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-black">
                              <ul className="space-y-2">
                                {entry.items.map((item, itemIndex) => (
                                  <li
                                    key={itemIndex}
                                    className="flex items-start gap-2 text-sm text-muted-foreground"
                                  >
                                    <div className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary/60" />
                                    <span className="leading-relaxed">
                                      {item}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {entry.button && (
                            <div className="flex justify-end">
                              <Button
                                variant="default"
                                size="sm"
                                className="group font-normal transition-all duration-200 hover:bg-primary hover:text-primary-foreground"
                                asChild
                              >
                                <a
                                  href={entry.button.url}
                                  target={
                                    entry.button.url.startsWith("http")
                                      ? "_blank"
                                      : undefined
                                  }
                                  rel={
                                    entry.button.url.startsWith("http")
                                      ? "noreferrer"
                                      : undefined
                                  }
                                >
                                  {entry.button.text}
                                  <ArrowUpRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                </a>
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
