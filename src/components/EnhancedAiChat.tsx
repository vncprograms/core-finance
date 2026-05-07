"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, TrendingUp, Target, ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { usePersonalizedBudgeting } from "@/contexts/PersonalizedBudgetingContext";
import { useFinancialData } from "@/hooks/useFinancialData";
import { useBudget, Budget } from "@/hooks/useBudget";
import { calculateCategoryData, getFoodAndDrinkSpending } from "@/lib/category-calculations";
import { MessageFormatter } from "./chat/MessageFormatter";

type Message = { 
  role: "user" | "assistant"; 
  content: string; 
  timestamp: Date;
  type?: 'budget' | 'insight' | 'general';
  actionButton?: {
    label: string;
    action: () => void;
  };
};

export function EnhancedAiChat() {
  const router = useRouter();
  const { user, session } = useAuth();
  const { userProfile } = usePersonalizedBudgeting();
  const { 
    transactions, 
    monthlyIncome, 
    monthlySpending, 
    accounts,
    totalBalance,
    checkingAccounts,
    savingsAccounts,
    netWorth,
    loading: dataLoading, 
    refreshData 
  } = useFinancialData();
  const { 
    budgets, 
    budgetCategories, 
    totalBudgeted,
    totalSpent,
    totalRemaining,
    overallPercentage,
    fetchBudgets 
  } = useBudget();
  
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: "assistant", 
      content: "Hello! I'm Nova, your AI financial automation assistant. I automatically analyze your finances and provide insights.\n\nI'm currently reviewing your financial data and will provide:\n• Automatic spending pattern analysis\n• Budget performance insights\n• Savings opportunities\n• Financial health recommendations\n• Proactive alerts about concerning patterns\n\nAsk me anything about your finances, or I'll provide automatic insights!", 
      timestamp: new Date(),
      type: 'general'
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const quickActions = [
    { label: "Create a budget", prompt: "Help me create a personalized budget" },
    { label: "Analyze spending", prompt: "Analyze my spending patterns" },
    { label: "Savings advice", prompt: "Give me savings advice" },
    { label: "Tax optimization", prompt: "Help me optimize my taxes" }
  ];

  const handleQuickAction = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const send = async () => {
    if (!input.trim() || loading) return;
    
    const userMessage: Message = { 
      role: "user", 
      content: input.trim(), 
      timestamp: new Date() 
    };
    
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input.trim();
    setInput("");
    setLoading(true);

    try {
      let currentTransactions = transactions || [];
      
      console.log('🔍 EnhancedAiChat - Initial check:', {
        transactionsFromHook: transactions?.length || 0,
        currentTransactionsLength: currentTransactions.length,
        monthlySpending,
        userId: user?.id,
        willFetch: !!user?.id
      });
      
      if (user?.id && session?.access_token) {
        console.log('🔍 EnhancedAiChat - 🔥 FETCHING TRANSACTIONS DIRECTLY (always fetch when userId exists)');
        try {
          const transResponse = await fetch(`/api/plaid/transactions`, {
            headers: {
              'Authorization': `Bearer ${session.access_token}`
            }
          });
          console.log('🔍 EnhancedAiChat - Fetch response status:', transResponse.status, transResponse.ok);
          
          if (transResponse.ok) {
            const transData = await transResponse.json();
            console.log('🔍 EnhancedAiChat - Fetch response data:', {
              hasTransactions: !!transData.transactions,
              transactionsLength: transData.transactions?.length || 0,
              keys: Object.keys(transData),
              firstTransaction: transData.transactions?.[0] ? {
                name: transData.transactions[0].name,
                amount: transData.transactions[0].amount
              } : null
            });
            
            if (transData.transactions && Array.isArray(transData.transactions) && transData.transactions.length > 0) {
              console.log('🔍 EnhancedAiChat - ✅✅✅ SUCCESS! Fetched', transData.transactions.length, 'transactions directly');
              currentTransactions = transData.transactions;
              console.log('🔍 EnhancedAiChat - currentTransactions NOW SET TO:', currentTransactions.length, 'items');
            } else {
              console.warn('🔍 EnhancedAiChat - ⚠️ Fetch succeeded but transactions array is empty, null, or not an array');
              console.warn('🔍 EnhancedAiChat - transData:', JSON.stringify(transData).substring(0, 500));
            }
          } else {
            const errorText = await transResponse.text();
            console.error('🔍 EnhancedAiChat - ❌ Fetch failed with status:', transResponse.status);
            console.error('🔍 EnhancedAiChat - Error response:', errorText.substring(0, 500));
          }
        } catch (err) {
          console.error('🔍 EnhancedAiChat - ❌❌❌ ERROR fetching transactions directly:', err);
          console.error('🔍 EnhancedAiChat - Error details:', err instanceof Error ? err.message : String(err));
        }
      } else {
        console.warn('🔍 EnhancedAiChat - ⚠️ No userId available, cannot fetch transactions');
      }
      
      console.log('🔍 EnhancedAiChat - 🔥🔥🔥 FINAL STATE BEFORE BUILDING REQUEST:', {
        currentTransactionsLength: currentTransactions.length,
        isArray: Array.isArray(currentTransactions),
        firstTransaction: currentTransactions[0] ? {
          name: currentTransactions[0].name,
          amount: currentTransactions[0].amount,
          category: currentTransactions[0].category
        } : 'NONE - ARRAY IS EMPTY',
        monthlySpending,
        hasUserId: !!user?.id
      });
      const lowerInput = currentInput.toLowerCase();
      const isBudgetRequest = lowerInput.includes('create') && lowerInput.includes('budget') ||
                             lowerInput.includes('make') && lowerInput.includes('budget') ||
                             lowerInput.includes('generate') && lowerInput.includes('budget') ||
                             lowerInput.includes('help me create a personalized budget');

      if (isBudgetRequest) {
        try {
          const budgetRes = await fetch('/api/ai/generate-budget', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              ...(session?.access_token ? { 'Authorization': `Bearer ${session.access_token}` } : {})
            },
            body: JSON.stringify({
              transactions: transactions || [],
              monthlyIncome: monthlyIncome || userProfile?.income?.net || 0,
              month: new Date().toISOString().slice(0, 7)
            }),
          });

          if (budgetRes.ok) {
            const budgetData = await budgetRes.json();
            const budgetCount = budgetData.count || 0;
            const detectedBills = budgetData.detectedBills || 0;
            const monthlyRecurringBills = budgetData.monthlyRecurringBills || 0;
            const upcomingPayments = budgetData.upcomingPayments || [];
            
            if (fetchBudgets) {
              fetchBudgets();
            }
            
            let messageContent = budgetData.message || `Great! I've created ${budgetCount} personalized budgets for you based on your spending patterns.`;
            
            if (detectedBills > 0) {
              messageContent += `\n\n📅 I also detected ${detectedBills} recurring bills from your transaction history`;
              if (monthlyRecurringBills > 0) {
                messageContent += ` totaling $${monthlyRecurringBills.toFixed(2)}/month.`;
              }
              if (upcomingPayments.length > 0) {
                const nextBill = upcomingPayments[0];
                const daysUntil = Math.ceil((new Date(nextBill.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                messageContent += `\n\n⏰ Your next bill is ${nextBill.name} for $${nextBill.amount.toFixed(2)}, due in ${daysUntil} days.`;
              }
            }
            
            messageContent += `\n\nThe budgets are optimized for your income and spending habits. Click the button below to view them!`;
            
            const reply: Message = { 
              role: "assistant", 
              content: messageContent,
              timestamp: new Date(),
              type: 'budget',
              actionButton: {
                label: 'View Budgets',
                action: () => router.push('/budget')
              }
            };
            setMessages(prev => [...prev, reply]);
            setLoading(false);
            return;
          } else {
            const errorData = await budgetRes.json().catch(() => ({}));
            throw new Error(errorData.error || 'Failed to create budgets');
          }
        } catch (budgetError) {
          console.error('Budget creation error:', budgetError);
          const errorReply: Message = { 
            role: "assistant", 
            content: `I encountered an issue creating your budgets. ${budgetError instanceof Error ? budgetError.message : 'Please try again later or create budgets manually in the Budget tab.'}`, 
            timestamp: new Date(),
            type: 'general'
          };
          setMessages(prev => [...prev, errorReply]);
          setLoading(false);
          return;
        }
      }

      console.log('🔍 EnhancedAiChat - Data Check:', {
        transactionsLength: transactions?.length || 0,
        transactionsIsArray: Array.isArray(transactions),
        monthlySpending,
        monthlyIncome,
        dataLoading,
        hasTransactions: transactions && transactions.length > 0
      });
      
      const { categoryData: categoryDataWithPercentages, totalSpending, expenseCategoryData } = calculateCategoryData(currentTransactions);
      
      console.log('🔍 EnhancedAiChat - After calculateCategoryData:', {
        categoryDataLength: categoryDataWithPercentages?.length || 0,
        totalSpending,
        expenseCategoryDataLength: expenseCategoryData?.length || 0
      });
      
      let foodAndDrinkData = getFoodAndDrinkSpending(categoryDataWithPercentages);
      console.log('EnhancedAiChat - Food and Drink from shared function:', foodAndDrinkData);
      console.log('EnhancedAiChat - All category names:', categoryDataWithPercentages.map(item => ({ name: item.name, amount: item.originalValue })));
      
      if (!foodAndDrinkData) {
        const foodCategoryItem = categoryDataWithPercentages.find(item => 
          item.name === 'Food and Drink' || 
          item.name.toLowerCase().includes('food') && item.name.toLowerCase().includes('drink')
        );
        if (foodCategoryItem) {
          foodAndDrinkData = {
            category: foodCategoryItem.name,
            amount: foodCategoryItem.originalValue,
            percentage: foodCategoryItem.percentage
          };
          console.log('EnhancedAiChat - Found Food and Drink manually:', foodAndDrinkData);
        } else {
          const anyFoodCategory = categoryDataWithPercentages.find(item => {
            const name = item.name.toLowerCase();
            return name.includes('food') || name.includes('dining') || name.includes('restaurant') || name.includes('drink') || name.includes('grocery');
          });
          if (anyFoodCategory) {
            foodAndDrinkData = {
              category: anyFoodCategory.name,
              amount: anyFoodCategory.originalValue,
              percentage: anyFoodCategory.percentage
            };
            console.log('EnhancedAiChat - Found food-related category:', foodAndDrinkData);
          }
        }
      }
      
      const top10Categories = categoryDataWithPercentages.slice(0, 10);
      let finalCategoryData = top10Categories;
      
      if (foodAndDrinkData && !top10Categories.find(item => item.name === foodAndDrinkData!.category)) {
        const foodCategoryItem = categoryDataWithPercentages.find(item => item.name === foodAndDrinkData!.category);
        if (foodCategoryItem) {
          finalCategoryData = [...top10Categories, foodCategoryItem];
        }
      }
      
      const spendingByCategory: Record<string, number> = {};
      expenseCategoryData.forEach(item => {
        spendingByCategory[item.name] = item.value;
      });
      
      const monthlySpendingAmount = monthlySpending > 0 ? monthlySpending : totalSpending;
      
      console.log('EnhancedAiChat - Category data (from shared function, matches dashboard):', finalCategoryData);
      console.log('EnhancedAiChat - Monthly spending:', monthlySpendingAmount);
      console.log('EnhancedAiChat - Total spending (from categories):', totalSpending);
      console.log('EnhancedAiChat - Food and Drink:', foodAndDrinkData);
      
      console.log('🔍 EnhancedAiChat - Sending context to API:', {
        transactionCount: transactions?.length || 0,
        transactionsIsArray: Array.isArray(transactions),
        transactionsFirstFew: transactions?.slice(0, 3).map(t => ({ name: t.name, amount: t.amount, category: t.category })) || [],
        monthlySpending: monthlySpendingAmount,
        monthlySpendingFromHook: monthlySpending,
        monthlyIncome,
        spendingCategories: Object.keys(spendingByCategory).length,
        spendingByCategoryKeys: Object.keys(spendingByCategory),
        topCategoriesLength: finalCategoryData?.length || 0,
        topCategoriesFirstFew: finalCategoryData?.slice(0, 3).map(c => ({ name: c.name, amount: c.originalValue })) || [],
        foodAndDrinkData,
        dataLoading,
        hasTransactions: transactions && transactions.length > 0
      });
      
      let calculatedIncome = monthlyIncome || 0;
      if (userProfile?.income?.net) {
        if (userProfile.income.frequency === 'annually') {
          calculatedIncome = userProfile.income.net / 12;
        } else if (userProfile.income.frequency === 'weekly') {
          calculatedIncome = userProfile.income.net * 4.33; // Average weeks per month
        } else if (userProfile.income.frequency === 'bi-weekly') {
          calculatedIncome = userProfile.income.net * 2.17; // Average bi-weeks per month
        } else {
          calculatedIncome = userProfile.income.net; // Already monthly
        }
      }
      if (monthlyIncome > calculatedIncome && monthlyIncome > 0) {
        calculatedIncome = monthlyIncome;
      }
      
      const incomeTransactions = currentTransactions.filter(t => t.amount > 0);
      
      const expensesByCategory: Record<string, { total: number; count: number; transactions: Array<{ name: string; amount: number; date: string }> }> = {};
      
      const expenses = currentTransactions.filter(t => t.amount < 0);
      expenses.forEach(t => {
        const category = t.category[0] || 'Other';
        if (!expensesByCategory[category]) {
          expensesByCategory[category] = { total: 0, count: 0, transactions: [] };
        }
        expensesByCategory[category].total += Math.abs(t.amount);
        expensesByCategory[category].count += 1;
        expensesByCategory[category].transactions.push({
          name: t.merchant_name || t.name || 'Unknown',
          amount: Math.abs(t.amount),
          date: t.date
        });
      });
      
      console.log('🔍 EnhancedAiChat - About to send to API:', {
        transactionsCount: currentTransactions.length,
        currentTransactionsIsArray: Array.isArray(currentTransactions),
        currentTransactionsFirst3: currentTransactions.slice(0, 3).map(t => ({ name: t.name, amount: t.amount })),
        topCategoriesCount: finalCategoryData.length,
        topCategories: finalCategoryData.slice(0, 3).map(c => ({ name: c.name, amount: c.originalValue })),
        foodAndDrinkData,
        spendingByCategoryKeys: Object.keys(spendingByCategory),
        expensesByCategoryKeys: Object.keys(expensesByCategory)
      });
      
      const requestBody = { 
          messages: [...messages, userMessage], 
          context: {
            userProfile,
            userId: user?.id,
            transactions: currentTransactions,
            transactionCount: currentTransactions.length,
            monthlyIncome: calculatedIncome,
            incomeTransactions: incomeTransactions.length,
            monthlySpending: monthlySpendingAmount,
            spendingByCategory,
            expensesByCategory,
            topCategories: finalCategoryData.map(item => ({
              category: item.name,
              amount: item.originalValue, // Original dollar amount
              percentage: item.percentage.toFixed(1) // Percentage from pie chart
            })),
            foodAndDrink: foodAndDrinkData ? {
              category: foodAndDrinkData.category,
              amount: foodAndDrinkData.amount,
              percentage: foodAndDrinkData.percentage.toFixed(1)
            } : null,
            accounts: accounts.map(acc => ({
              name: acc.name,
              type: acc.type,
              subtype: acc.subtype,
              balance: acc.balances.current || 0,
              available: acc.balances.available || 0
            })),
            totalBalance,
            checkingAccounts: checkingAccounts.length,
            savingsAccounts: savingsAccounts.length,
            netWorth,
            budgets: budgets.map(b => ({
              name: b.name,
              category: b.name,
              limit: b.limit,
              spent: b.spent,
              remaining: b.remaining,
              percentage: b.percentage,
              isEssential: b.isEssential
            })),
            budgetCount: budgets.length,
            totalBudgeted,
            totalSpent,
            totalRemaining,
            overallPercentage
          },
          userProfile: userProfile || undefined
        };
      
      if (!requestBody.context.transactions || requestBody.context.transactions.length === 0) {
        console.error('🔍 EnhancedAiChat - 🚨🚨🚨 CRITICAL: Transactions missing from requestBody! Fetching again...');
        if (user?.id && session?.access_token) {
          try {
            const emergencyFetch = await fetch(`/api/plaid/transactions`, {
              headers: {
                'Authorization': `Bearer ${session.access_token}`
              }
            });
            if (emergencyFetch.ok) {
              const emergencyData = await emergencyFetch.json();
              if (emergencyData.transactions && emergencyData.transactions.length > 0) {
                console.log('🔍 EnhancedAiChat - ✅ Emergency fetch successful:', emergencyData.transactions.length, 'transactions');
                requestBody.context.transactions = emergencyData.transactions;
                requestBody.context.transactionCount = emergencyData.transactions.length;
                
                const { categoryData: emergencyCategoryData } = calculateCategoryData(emergencyData.transactions);
                requestBody.context.topCategories = emergencyCategoryData.slice(0, 10).map(item => ({
                  category: item.name,
                  amount: item.originalValue,
                  percentage: item.percentage.toFixed(1)
                }));
                
                const emergencyFoodData = getFoodAndDrinkSpending(emergencyCategoryData);
                if (emergencyFoodData) {
                  requestBody.context.foodAndDrink = {
                    category: emergencyFoodData.category,
                    amount: emergencyFoodData.amount,
                    percentage: emergencyFoodData.percentage.toFixed(1)
                  };
                }
              }
            }
          } catch (err) {
            console.error('🔍 EnhancedAiChat - Emergency fetch failed:', err);
          }
        }
      }
      
      console.log('🔍 EnhancedAiChat - 🔥🔥🔥 FINAL REQUEST BODY VERIFICATION:', {
        contextTransactionsLength: requestBody.context.transactions?.length || 0,
        contextTransactionsIsArray: Array.isArray(requestBody.context.transactions),
        contextTransactionCount: requestBody.context.transactionCount,
        contextTopCategoriesLength: requestBody.context.topCategories?.length || 0,
        contextFoodAndDrink: requestBody.context.foodAndDrink,
        contextMonthlySpending: requestBody.context.monthlySpending,
        contextSpendingByCategoryKeys: Object.keys(requestBody.context.spendingByCategory || {}),
        firstTransactionInContext: requestBody.context.transactions?.[0] ? {
          name: requestBody.context.transactions[0].name,
          amount: requestBody.context.transactions[0].amount
        } : 'NONE - TRANSACTIONS ARRAY IS EMPTY OR MISSING',
        requestBodyKeys: Object.keys(requestBody),
        contextKeys: Object.keys(requestBody.context || {})
      });
      
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      
      if (data.error && !data.reply && !data.response) {
        throw new Error(data.error);
      }
      
      const reply: Message = { 
        role: "assistant", 
        content: data.response || data.reply || "I'm processing your request...", 
        timestamp: new Date(),
        type: data.type || 'general'
      };
      
      setMessages(prev => [...prev, reply]);
      
      if (data.actions && data.actions.length > 0) {
        data.actions.forEach((action: { type: string; [key: string]: unknown }) => {
          console.log('AI Action:', action);
        });
      }
    } catch (error) {
      console.error('AI Chat Error:', error);
      let errorMessage = "I apologize, but I'm having trouble processing your request right now.";
      
      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('API key')) {
          errorMessage = "I'm having trouble connecting to the AI service. Please check that OPENAI_API_KEY is configured in your environment variables. Once configured, I'll be able to answer any questions you have!";
        } else if (error.message.includes('429') || error.message.includes('rate limit')) {
          errorMessage = "I'm receiving too many requests right now. Please wait a moment and try again.";
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = "I'm having trouble connecting to the server. Please check your internet connection and try again.";
        }
      }
      
      const errorReply: Message = { 
        role: "assistant", 
        content: errorMessage, 
        timestamp: new Date(),
        type: 'general'
      };
      setMessages(prev => [...prev, errorReply]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const getMessageIcon = (role: string, type?: string) => {
    if (role === 'user') {
      return <User className="w-5 h-5 text-blue-400" />;
    }
    
    switch (type) {
      case 'budget': return <Target className="w-5 h-5 text-green-400" />;
      case 'insight': return <TrendingUp className="w-5 h-5 text-purple-400" />;
      default: return <Bot className="w-5 h-5 text-blue-400" />;
    }
  };

  const getMessageStyle = (role: string) => {
    if (role === 'user') {
      return "bg-gradient-to-r from-blue-500 to-blue-600 text-white ml-12 shadow-blue-500/20";
    }
    return "bg-gradient-to-br from-gray-800/95 to-gray-900/95 text-gray-100 mr-12 border border-gray-700/50 backdrop-blur-sm";
  };

  return (
    <div className="flex flex-col h-full">
      {}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-gray-900/30 to-transparent">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, delay: index * 0.05, type: "spring", stiffness: 100 }}
              className={`flex items-start gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg ${
                message.role === 'user' 
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 ring-2 ring-blue-400/30' 
                  : 'bg-gradient-to-r from-purple-600/80 to-blue-600/80 border-2 border-purple-400/30'
              }`}>
                {getMessageIcon(message.role, message.type)}
              </div>

              {}
              <div className={`max-w-[75%] rounded-2xl px-5 py-4 ${getMessageStyle(message.role)} shadow-lg`}>
                {message.role === 'assistant' ? (
                  <div className="text-sm leading-relaxed">
                    <MessageFormatter content={message.content} />
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                )}
                
                {}
                {message.actionButton && message.role === 'assistant' && (
                  <motion.button
                    onClick={message.actionButton.action}
                    className="mt-3 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Target className="w-4 h-4" />
                    {message.actionButton.label}
                    <ExternalLink className="w-3 h-3" />
                  </motion.button>
                )}
                
                <div className={`text-xs mt-2 ${
                  message.role === 'user' ? 'text-blue-200' : 'text-gray-400'
                }`}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-purple-600/80 to-blue-600/80 border-2 border-purple-400/30 flex items-center justify-center shadow-lg">
              <Bot className="w-5 h-5 text-blue-300 animate-pulse" />
            </div>
            <div className="bg-gradient-to-br from-gray-800/95 to-gray-900/95 text-gray-100 mr-12 border border-gray-700/50 rounded-2xl px-5 py-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="flex space-x-1.5">
                  <motion.div 
                    className="w-2.5 h-2.5 bg-blue-400 rounded-full"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                  />
                  <motion.div 
                    className="w-2.5 h-2.5 bg-purple-400 rounded-full"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.div 
                    className="w-2.5 h-2.5 bg-blue-400 rounded-full"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                  />
                </div>
                <span className="text-sm text-gray-300 font-medium">Nova is thinking...</span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {}
      {messages.length === 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="px-6 pb-4"
        >
          <p className="text-xs text-gray-400 mb-3 font-medium uppercase tracking-wider">Quick Actions</p>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, index) => (
              <motion.button
                key={index}
                onClick={() => handleQuickAction(action.prompt)}
                className="flex items-center gap-3 p-4 bg-gradient-to-br from-gray-800/60 to-gray-900/60 hover:from-gray-700/70 hover:to-gray-800/70 border-2 border-gray-600/30 rounded-xl transition-all duration-300 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 group"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <span className="text-sm text-gray-200 group-hover:text-white transition-colors font-medium">{action.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {}
      <div className="p-4 sm:p-5 border-t border-gray-800/60 bg-gradient-to-br from-black/60 via-slate-900/70 to-black/70 backdrop-blur-xl">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about your finances..."
              className="w-full px-5 py-3.5 sm:py-4 bg-gradient-to-r from-slate-900/90 to-slate-950/90 border border-slate-700/60 rounded-2xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/30 transition-all duration-300 shadow-[0_0_0_1px_rgba(15,23,42,0.9)]"
              disabled={loading}
            />
            {input && (
              <motion.div 
              className="absolute right-4 top-1/2 transform -translate-y-1/2"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              >
                <Sparkles className="w-5 h-5 text-blue-400" />
              </motion.div>
            )}
          </div>
          <div className="flex items-center">
            <motion.button
              onClick={send}
              disabled={!input.trim() || loading}
              className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-slate-700 disabled:to-slate-800 text-white rounded-2xl flex items-center justify-center transition-all duration-300 disabled:cursor-not-allowed shadow-lg hover:shadow-xl disabled:shadow-none"
              whileHover={!loading && input.trim() ? { scale: 1.05 } : {}}
              whileTap={!loading && input.trim() ? { scale: 0.95 } : {}}
            >
              <Send className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
        
        <div className="mt-3 flex items-center justify-between text-[11px] text-gray-500">
          <span>Press Enter to send, Shift+Enter for new line</span>
          <span className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/5 border border-emerald-400/30">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            <span className="font-medium text-emerald-300">Nova is online</span>
          </span>
        </div>
      </div>
    </div>
  );
}

