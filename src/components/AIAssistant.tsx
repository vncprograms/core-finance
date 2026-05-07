"use client";
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Brain, Send, X, Loader2, AlertCircle, Sparkles, TrendingUp, PiggyBank, Lightbulb, Mic, Paperclip } from 'lucide-react';
import { MessageFormatter } from './chat/MessageFormatter';
import { CompactChatInput } from './ui/bolt-style-chat';
import { useAuth } from '@/contexts/AuthContext';
import { useFinancialData } from '@/hooks/useFinancialData';
import { useBudget } from '@/hooks/useBudget';
import { calculateCategoryData, getFoodAndDrinkSpending } from '@/lib/category-calculations';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function AIAssistant() {
  const { user, session } = useAuth();
  const { transactions, monthlyIncome, monthlySpending, accounts } = useFinancialData();
  const { budgets, totalBudgeted, totalSpent } = useBudget();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpenAssistant = () => {
      setIsOpen(true);
    };
    
    window.addEventListener('openAIAssistant', handleOpenAssistant);
    return () => window.removeEventListener('openAIAssistant', handleOpenAssistant);
  }, []);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hi, I\'m Nova — your automated financial copilot. I analyze spending, optimize budgets, and generate personalized insights. How can I assist you today?',
      timestamp: new Date()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const hasOpenAIKey = () => {
    return typeof window !== 'undefined' && 
           (process.env.NEXT_PUBLIC_OPENAI_API_KEY || 
            localStorage.getItem('openai_api_key'));
  };

  const sendMessage = async (messageText?: string) => {
    const messageToSend = messageText?.trim() ?? '';
    if (!messageToSend || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);
    setError(null);

    try {
      if (!hasOpenAIKey()) {
        throw new Error('OpenAI API key not configured. Please add your API key in settings.');
      }

      let currentTransactions = transactions || [];
      
      if (!currentTransactions.length && monthlySpending > 0 && user?.id && session?.access_token) {
        console.log('🔍 AIAssistant - Fetching transactions directly...');
        try {
          const transResponse = await fetch(`/api/plaid/transactions`, {
            headers: {
              'Authorization': `Bearer ${session.access_token}`
            }
          });
          if (transResponse.ok) {
            const transData = await transResponse.json();
            if (transData.transactions && transData.transactions.length > 0) {
              console.log('🔍 AIAssistant - ✅ Fetched', transData.transactions.length, 'transactions');
              currentTransactions = transData.transactions;
            }
          }
        } catch (err) {
          console.error('🔍 AIAssistant - Error fetching transactions:', err);
        }
      }
      
      const { categoryData: categoryDataWithPercentages, totalSpending, expenseCategoryData } = calculateCategoryData(currentTransactions);
      
      const foodAndDrinkData = getFoodAndDrinkSpending(categoryDataWithPercentages);
      
      const spendingByCategory: Record<string, number> = {};
      expenseCategoryData.forEach(item => {
        spendingByCategory[item.name] = item.value;
      });
      
      const topCategories = categoryDataWithPercentages.slice(0, 10).map(item => ({
        category: item.name,
        amount: item.originalValue,
        percentage: item.percentage.toFixed(1)
      }));
      
      const financialContext = {
        userProfile: undefined, // Add if you have userProfile context
        userId: user?.id,
        transactions: currentTransactions,
        transactionCount: currentTransactions.length,
        monthlyIncome,
        monthlySpending,
        spendingByCategory,
        topCategories,
        foodAndDrink: foodAndDrinkData ? {
          category: foodAndDrinkData.category,
          amount: foodAndDrinkData.amount,
          percentage: foodAndDrinkData.percentage.toFixed(1)
        } : null,
        accounts: accounts.map(acc => ({
          name: acc.name,
          type: acc.type,
          subtype: acc.subtype,
          balance: acc.balances.current || 0
        })),
        budgets: budgets.map(b => ({
          name: b.name,
          limit: b.limit,
          spent: b.spent,
          remaining: b.remaining,
          percentage: b.percentage
        })),
        budgetCount: budgets.length,
        totalBudgeted,
        totalSpent
      };

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token || ''}`
        },
        body: JSON.stringify({
          message: messageToSend,
          context: financialContext,
          conversationHistory: messages.slice(-5).map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get AI response');
      }

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response || 'I apologize, but I couldn\'t generate a response. Please try again.',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I'm sorry, but I encountered an error: ${errorMessage}. Please check your OpenAI API key configuration in settings.`,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full shadow-lg flex items-center justify-center text-white z-50 core-shadow hover:underglow-blue transition-all"
      >
        <Brain className="w-6 h-6" />
      </motion.button>
    );
  }

  return (
    <AnimatePresence>
      {}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setIsOpen(false)}
        className="fixed inset-0 z-[100] backdrop-blur-md"
        style={{
          background: `
            radial-gradient(circle at 50% 30%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(139, 92, 246, 0.12) 0%, transparent 50%),
            radial-gradient(circle at 20% 80%, rgba(14, 165, 233, 0.1) 0%, transparent 50%),
            rgba(0, 0, 0, 0.6)
          `,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)'
        }}
      />
      
      {}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none"
        onClick={(e) => e.stopPropagation()}
      >
        <Card className="neon-glass w-full max-w-2xl h-[80vh] max-h-[700px] flex flex-col shadow-2xl pointer-events-auto" style={{
          boxShadow: '0 20px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(59,130,246,0.2), 0 0 80px rgba(59,130,246,0.15)'
        }}>
          {}
          <div className="relative px-8 pt-6 pb-4 border-b border-white/10" style={{
            background: 'linear-gradient(180deg, rgba(59,130,246,0.08) 0%, transparent 100%)',
            borderImage: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.4), transparent) 1'
          }}>
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.div 
                  className="relative w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/40"
                  animate={{ 
                    boxShadow: [
                      '0 0 20px rgba(139, 92, 246, 0.4)',
                      '0 0 30px rgba(59, 130, 246, 0.5)',
                      '0 0 20px rgba(139, 92, 246, 0.4)'
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Brain className="w-6 h-6 text-white" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-400/20 to-blue-400/20 blur-sm" />
                </motion.div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-xl font-semibold tracking-tight text-white">
                      NOVA
                    </h3>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          hasOpenAIKey() ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                        }`}
                      />
                      <span className="text-[10px] font-medium text-emerald-300 tracking-wide">
                        {hasOpenAIKey() ? 'Ready' : 'API key required'}
                      </span>
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Your AI financial copilot — budgeting, forecasting, and optimization automated.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setIsOpen(false)}
                variant="ghost"
                className="p-2.5 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {!hasOpenAIKey() && (
            <div className="p-4 bg-yellow-500/10 border-b border-yellow-500/30">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-yellow-400 text-sm font-medium">OpenAI API Key Required</p>
                  <p className="text-yellow-400/80 text-xs mt-1">
                    Add your OpenAI API key in Settings to enable AI features.
                  </p>
                </div>
              </div>
            </div>
          )}

          <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
              {}
              {messages.length === 1 && messages[0].role === 'assistant' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-8"
                >
                  <p className="text-white/80 text-sm mb-4 font-semibold tracking-wide uppercase">Quick Actions</p>
                  <div className="grid grid-cols-2 gap-3">
                    <motion.button
                      onClick={() => sendMessage('Create a budget for me based on my spending')}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="group relative px-5 py-4 bg-gradient-to-br from-purple-500/25 via-purple-600/20 to-blue-500/25 border border-purple-400/40 rounded-2xl text-white backdrop-blur-xl transition-all duration-300 text-left overflow-hidden hover:border-purple-300/60 hover:shadow-lg hover:shadow-purple-500/20"
                      style={{
                        background: `
                          radial-gradient(120% 120% at 0% 0%, rgba(139, 92, 246, 0.3), transparent 60%),
                          linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(59, 130, 246, 0.25) 100%)
                        `,
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)'
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/15 transition-colors">
                          <PiggyBank className="w-5 h-5 text-purple-300" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm mb-1">Create Budget</div>
                          <div className="text-xs text-white/60 leading-relaxed">Build an automated budget in seconds</div>
                        </div>
                      </div>
                    </motion.button>
                    <motion.button
                      onClick={() => sendMessage('Analyze my spending patterns')}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="group relative px-5 py-4 bg-gradient-to-br from-blue-500/25 via-cyan-500/20 to-teal-500/25 border border-blue-400/40 rounded-2xl text-white backdrop-blur-xl transition-all duration-300 text-left overflow-hidden hover:border-blue-300/60 hover:shadow-lg hover:shadow-blue-500/20"
                      style={{
                        background: `
                          radial-gradient(120% 120% at 0% 0%, rgba(59, 130, 246, 0.3), transparent 60%),
                          linear-gradient(135deg, rgba(59, 130, 246, 0.25) 0%, rgba(14, 165, 233, 0.25) 100%)
                        `,
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)'
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/15 transition-colors">
                          <TrendingUp className="w-5 h-5 text-blue-300" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm mb-1">Analyze Spending</div>
                          <div className="text-xs text-white/60 leading-relaxed">View breakdowns by category</div>
                        </div>
                      </div>
                    </motion.button>
                    <motion.button
                      onClick={() => sendMessage('How can I save more money?')}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="group relative px-5 py-4 bg-gradient-to-br from-green-500/25 via-emerald-500/20 to-teal-500/25 border border-green-400/40 rounded-2xl text-white backdrop-blur-xl transition-all duration-300 text-left overflow-hidden hover:border-green-300/60 hover:shadow-lg hover:shadow-green-500/20"
                      style={{
                        background: `
                          radial-gradient(120% 120% at 0% 0%, rgba(34, 197, 94, 0.3), transparent 60%),
                          linear-gradient(135deg, rgba(34, 197, 94, 0.25) 0%, rgba(20, 184, 166, 0.25) 100%)
                        `,
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)'
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/15 transition-colors">
                          <PiggyBank className="w-5 h-5 text-green-300" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm mb-1">Save Money</div>
                          <div className="text-xs text-white/60 leading-relaxed">Discover savings opportunities</div>
                        </div>
                      </div>
                    </motion.button>
                    <motion.button
                      onClick={() => sendMessage('Give me financial recommendations')}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="group relative px-5 py-4 bg-gradient-to-br from-pink-500/25 via-purple-500/20 to-indigo-500/25 border border-pink-400/40 rounded-2xl text-white backdrop-blur-xl transition-all duration-300 text-left overflow-hidden hover:border-pink-300/60 hover:shadow-lg hover:shadow-pink-500/20"
                      style={{
                        background: `
                          radial-gradient(120% 120% at 0% 0%, rgba(236, 72, 153, 0.3), transparent 60%),
                          linear-gradient(135deg, rgba(236, 72, 153, 0.25) 0%, rgba(139, 92, 246, 0.25) 100%)
                        `,
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)'
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/15 transition-colors">
                          <Lightbulb className="w-5 h-5 text-pink-300" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm mb-1">Get Recommendations</div>
                          <div className="text-xs text-white/60 leading-relaxed">Personalized financial insights</div>
                        </div>
                      </div>
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.4, type: "spring", stiffness: 100 }}
                  className={`flex items-start gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  {}
                  <motion.div 
                    className={`relative w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${
                      message.role === 'user' 
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 ring-2 ring-blue-400/40' 
                        : 'bg-gradient-to-r from-purple-600/90 to-blue-600/90 border-2 border-purple-400/50'
                    }`}
                    animate={message.role === 'assistant' ? {
                      boxShadow: [
                        '0 0 20px rgba(139, 92, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.2)',
                        '0 0 30px rgba(139, 92, 246, 0.6), 0 0 60px rgba(59, 130, 246, 0.3)',
                        '0 0 20px rgba(139, 92, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.2)'
                      ]
                    } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {message.role === 'user' ? (
                      <Brain className="w-5 h-5 text-white" />
                    ) : (
                      <Brain className="w-5 h-5 text-blue-200" />
                    )}
                    {message.role === 'assistant' && (
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-400/30 to-blue-400/30 blur-md -z-10" />
                    )}
                  </motion.div>
                  
                  {}
                  <div
                    className={`max-w-[75%] rounded-2xl px-5 py-4 shadow-xl ${
                      message.role === 'user'
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white ml-12 shadow-blue-500/30'
                        : 'text-gray-100 mr-12 border border-purple-400/30 backdrop-blur-xl'
                    }`}
                    style={message.role === 'assistant' ? {
                      background: `
                        radial-gradient(120% 120% at 0% 0%, rgba(139, 92, 246, 0.15), transparent 60%),
                        linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(2, 6, 23, 0.98) 100%)
                      `,
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.4), 0 0 0 1px rgba(139, 92, 246, 0.2), inset 0 1px 0 rgba(255,255,255,0.1)'
                    } : {}}
                  >
                    {message.role === 'assistant' ? (
                      <div className="text-sm leading-relaxed text-white/95">
                        <MessageFormatter content={message.content} />
                      </div>
                    ) : (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    )}
                    <p className={`text-xs mt-3 ${
                      message.role === 'user' ? 'text-blue-200/80' : 'text-gray-500'
                    }`}>
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-4"
                >
                  <motion.div 
                    className="relative w-11 h-11 rounded-2xl bg-gradient-to-r from-purple-600/90 to-blue-600/90 border-2 border-purple-400/50 flex items-center justify-center shadow-lg"
                    animate={{
                      boxShadow: [
                        '0 0 20px rgba(139, 92, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.2)',
                        '0 0 30px rgba(139, 92, 246, 0.6), 0 0 60px rgba(59, 130, 246, 0.3)',
                        '0 0 20px rgba(139, 92, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.2)'
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Brain className="w-5 h-5 text-blue-200 animate-pulse" />
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-400/30 to-blue-400/30 blur-md -z-10" />
                  </motion.div>
                  <div 
                    className="text-gray-100 mr-12 border border-purple-400/30 rounded-2xl px-5 py-4 shadow-xl backdrop-blur-xl"
                    style={{
                      background: `
                        radial-gradient(120% 120% at 0% 0%, rgba(139, 92, 246, 0.15), transparent 60%),
                        linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(2, 6, 23, 0.98) 100%)
                      `,
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.4), 0 0 0 1px rgba(139, 92, 246, 0.2), inset 0 1px 0 rgba(255,255,255,0.1)'
                    }}
                  >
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
                      <span className="text-sm text-white/90 font-medium">Nova is thinking...</span>
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-8 py-6 border-t border-white/10" style={{
              background: 'linear-gradient(180deg, transparent 0%, rgba(59,130,246,0.05) 100%)',
              borderImage: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.3), transparent) 1'
            }}>
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />
              <CompactChatInput
                onSend={(message) => sendMessage(message)}
                placeholder={hasOpenAIKey() ? "Ask Nova anything — budgeting, spending, or financial planning" : "Add OpenAI API key in Settings to enable AI"}
              />
              <div className="mt-3 flex items-center justify-between text-xs" style={{ color: '#A5A5A5' }}>
                <span className="tracking-wide">Press Enter to send</span>
                <span className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-[11px] font-medium text-emerald-300 tracking-wide">Nova is online</span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}

