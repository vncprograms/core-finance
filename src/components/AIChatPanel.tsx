"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedAIChat } from "@/components/ui/animated-ai-chat";
import { useAuth } from "@/contexts/AuthContext";
import { useFinancialData } from "@/hooks/useFinancialData";
import { useBudget } from "@/hooks/useBudget";
import { calculateCategoryData, getFoodAndDrinkSpending } from "@/lib/category-calculations";
import { MessageFormatter } from "./chat/MessageFormatter";
import { cn } from "@/lib/utils";

export function AIChatPanel() {
  const { user, session } = useAuth();
  const { transactions, monthlyIncome, monthlySpending, accounts } = useFinancialData();
  const { budgets, totalBudgeted, totalSpent } = useBudget();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("openAIAssistant", handleOpen);
    return () => window.removeEventListener("openAIAssistant", handleOpen);
  }, []);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const sendToAPI = useCallback(
    async (userText: string) => {
      if (!session?.access_token) return;
      const newMessages = [...messages, { role: "user" as const, content: userText }];
      setMessages(newMessages);

      let currentTransactions = transactions || [];
      if (!currentTransactions.length && user?.id && session?.access_token) {
        try {
          const res = await fetch("/api/plaid/transactions", {
            headers: { Authorization: `Bearer ${session.access_token}` },
          });
          if (res.ok) {
            const data = await res.json();
            if (data.transactions?.length) currentTransactions = data.transactions;
          }
        } catch {
        }
      }

      const { categoryData: categoryDataWithPercentages, expenseCategoryData } = calculateCategoryData(currentTransactions);
      const foodAndDrinkData = getFoodAndDrinkSpending(categoryDataWithPercentages);
      const spendingByCategory: Record<string, number> = {};
      expenseCategoryData.forEach((item: { name: string; value: number }) => {
        spendingByCategory[item.name] = item.value;
      });
      const topCategories = categoryDataWithPercentages.slice(0, 10).map((item: { name: string; percentage: number; originalValue: number }) => ({
        category: item.name,
        amount: item.originalValue,
        percentage: item.percentage.toFixed(1),
      }));

      const context = {
        transactions: currentTransactions,
        transactionCount: currentTransactions.length,
        monthlyIncome,
        monthlySpending,
        spendingByCategory,
        topCategories,
        foodAndDrink: foodAndDrinkData
          ? { category: foodAndDrinkData.category, amount: foodAndDrinkData.amount, percentage: foodAndDrinkData.percentage.toFixed(1) }
          : null,
        accounts: (accounts || []).map((a: { name: string; type: string; balances: { current: number | null } }) => ({
          name: a.name,
          type: a.type,
          balance: a.balances?.current ?? 0,
        })),
        budgetCount: budgets?.length ?? 0,
        totalBudgeted,
        totalSpent,
      };

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            messages: newMessages,
            context,
          }),
        });
        const data = await res.json();
        const reply = data?.response || data?.reply || "I couldn’t process that. Please try again.";
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      } catch {
        setMessages((prev) => [...prev, { role: "assistant", content: "Something went wrong. Please try again." }]);
      }
    },
    [user?.id, session?.access_token, messages, transactions, monthlyIncome, monthlySpending, accounts, budgets, totalBudgeted, totalSpent]
  );

  const safeSendToAPI = useCallback(
    async (text: string) => {
      await sendToAPI(text);
    },
    [sendToAPI]
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
          aria-hidden
        />
        <motion.div
          className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-white/[0.08] bg-zinc-950/95 shadow-2xl overflow-hidden lab-bg"
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
            <span className="text-sm font-medium text-white/90">Core AI</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {messages.length > 0 && (
            <div className="flex-1 overflow-y-auto min-h-[120px] max-h-[40vh] px-4 py-3 space-y-3">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-xl px-4 py-2.5 text-sm",
                      msg.role === "user"
                        ? "bg-white/10 text-white"
                        : "bg-white/[0.06] text-white/90 border border-white/[0.06]"
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <div className="message-content prose prose-invert prose-sm max-w-none">
                        <MessageFormatter content={msg.content} />
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="border-t border-white/[0.06] p-2">
            <AnimatedAIChat
              embedded
              onSend={safeSendToAPI}
              brandName="Core"
              placeholder="Ask Core AI about budgets, spending, or planning…"
            />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
