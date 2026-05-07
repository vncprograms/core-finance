"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';
import {
  Send,
  Bot,
  User,
  Loader2,
  Brain,
  Lightbulb,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  Calendar,
  Target,
  Paperclip,
  Command,
  PiggyBank,
  BarChart3,
  Sparkles,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  insights?: {
    type: 'positive' | 'negative' | 'neutral' | 'warning';
    title: string;
    description: string;
    action?: string;
  }[];
}

interface AIChatProps {
  transactions: any[];
  budgets: any[];
  onActionClick?: (action: string) => void;
}

const COMMAND_SUGGESTIONS = [
  { icon: <PiggyBank className="w-4 h-4" />, label: "Budget", description: "Review or adjust budget", prefix: "/budget" },
  { icon: <DollarSign className="w-4 h-4" />, label: "Spending", description: "Analyze spending", prefix: "/spending" },
  { icon: <TrendingUp className="w-4 h-4" />, label: "Insights", description: "Financial insights", prefix: "/insights" },
  { icon: <BarChart3 className="w-4 h-4" />, label: "Summary", description: "Monthly summary", prefix: "/summary" },
  { icon: <Sparkles className="w-4 h-4" />, label: "Improve", description: "Improve my finances", prefix: "/improve" },
];

export function AIChat({ transactions, budgets, onActionClick }: AIChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'ai',
      content: "Hi! I'm your AI financial assistant. I can help you understand your spending patterns, suggest budget improvements, and answer questions about your finances. What would you like to know?",
      timestamp: new Date(),
      insights: [
        {
          type: 'positive',
          title: 'Quick Start',
          description: 'Try asking: "How much did I spend on dining last month?" or "What are my biggest expenses?"'
        }
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const commandPaletteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inputValue.startsWith('/') && !inputValue.includes(' ')) {
      setShowCommandPalette(true);
      const idx = COMMAND_SUGGESTIONS.findIndex((cmd) => cmd.prefix.startsWith(inputValue));
      setActiveSuggestion(idx >= 0 ? idx : -1);
    } else {
      setShowCommandPalette(false);
    }
  }, [inputValue]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const commandButton = document.querySelector('[data-command-button]');
      if (commandPaletteRef.current && !commandPaletteRef.current.contains(target) && !commandButton?.contains(target)) {
        setShowCommandPalette(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateAIResponse = async (userMessage: string): Promise<{ content: string; insights?: any[] }> => {
    try {
      const totalSpending = transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);
      const monthlySpending = totalSpending;
      const topCategories = transactions
        .filter(t => t.amount < 0)
        .reduce((acc, t) => {
          const category = t.category[0] || 'Other';
          acc[category] = (acc[category] || 0) + Math.abs(t.amount);
          return acc;
        }, {} as Record<string, number>);

      const sortedCategories = Object.entries(topCategories)
        .sort(([,a], [,b]) => (b as number) - (a as number))
        .slice(0, 3);

      const context = {
        monthlySpending,
        transactionCount: transactions.length,
        budgetCount: budgets.length,
        topCategories: sortedCategories.map(([cat, amount]) => ({ category: cat, amount }))
      };

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          context,
          conversationHistory: []
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();
      const aiContent = data.reply || data.response || "I'm processing your request...";

      const insights: any[] = [];
      const lowerMessage = userMessage.toLowerCase();
      
      if (lowerMessage.includes('spending') || lowerMessage.includes('spent')) {
        if (monthlySpending > 3000) {
          insights.push({
            type: 'warning' as const,
            title: 'High Spending Alert',
            description: `Your monthly spending is $${monthlySpending.toFixed(2)}, which is above average.`,
            action: 'Review Budget'
          });
        } else {
          insights.push({
            type: 'positive' as const,
            title: 'Good Spending Control',
            description: `Your monthly spending of $${monthlySpending.toFixed(2)} is well-managed.`,
            action: 'View Details'
          });
        }
      }

      if (lowerMessage.includes('budget') || lowerMessage.includes('budgets')) {
        if (budgets.length === 0) {
          insights.push({
            type: 'warning' as const,
            title: 'No Budgets Set',
            description: 'You haven\'t created any budgets yet. This makes it hard to track spending.',
            action: 'Create Budget'
          });
        } else {
          const overBudget = budgets.filter((b: any) => b.percentage > 100).length;
          if (overBudget > 0) {
            insights.push({
              type: 'warning' as const,
              title: 'Over Budget Categories',
              description: `${overBudget} categories are over budget. Consider adjusting your spending.`,
              action: 'Review Budgets'
            });
          } else {
            insights.push({
              type: 'positive' as const,
              title: 'Budget On Track',
              description: 'All your budget categories are within limits. Great job!',
              action: 'View Details'
            });
          }
        }
      }

      return {
        content: aiContent,
        insights: insights.length > 0 ? insights : undefined
      };
    } catch (error) {
      console.error('AI Chat Error:', error);
      return {
        content: "I apologize, but I'm having trouble processing your request right now. Please check your connection and try again in a moment.",
        insights: []
      };
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await generateAIResponse(inputValue);
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: response.content,
        timestamp: new Date(),
        insights: response.insights
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error generating AI response:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: "I'm sorry, I encountered an error. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const selectCommandSuggestion = (index: number) => {
    if (index >= 0 && index < COMMAND_SUGGESTIONS.length) {
      const cmd = COMMAND_SUGGESTIONS[index];
      setInputValue(cmd.prefix + ' ');
      setShowCommandPalette(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (showCommandPalette) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveSuggestion((prev) => (prev < COMMAND_SUGGESTIONS.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveSuggestion((prev) => (prev > 0 ? prev - 1 : COMMAND_SUGGESTIONS.length - 1));
      } else if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        if (activeSuggestion >= 0) {
          selectCommandSuggestion(activeSuggestion);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setShowCommandPalette(false);
      }
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'positive': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'negative': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
      default: return <Lightbulb className="w-4 h-4 text-blue-400" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'positive': return 'border-green-500/30 bg-green-500/10';
      case 'negative': return 'border-red-500/30 bg-red-500/10';
      case 'warning': return 'border-yellow-500/30 bg-yellow-500/10';
      default: return 'border-blue-500/30 bg-blue-500/10';
    }
  };

  return (
    <Card className="relative backdrop-blur-2xl bg-white/[0.02] rounded-2xl border border-white/[0.05] shadow-2xl h-[600px] flex flex-col overflow-hidden">
      <CardHeader className="!p-0 mb-4">
        <CardTitle className="text-white text-xl font-bold flex items-center gap-3">
          <Brain className="w-6 h-6 text-blue-400" />
          AI Financial Assistant
        </CardTitle>
        <p className="text-white/70 text-sm">
          Ask questions about your spending, budgets, and financial goals. Type / for commands.
        </p>
      </CardHeader>

      <CardContent className="!p-0 flex-1 flex flex-col min-h-0">
        {}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start gap-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.type === 'user' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-white/10 text-white'
                  }`}>
                    {message.type === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  
                  <div className={`rounded-lg p-4 ${
                    message.type === 'user' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-white/5 text-white'
                  }`}>
                    <p className="text-sm leading-relaxed">{message.content}</p>
                    <p className="text-xs opacity-70 mt-2">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                    
                    {}
                    {message.insights && message.insights.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {message.insights.map((insight, index) => (
                          <div
                            key={index}
                            className={`p-3 rounded-lg border ${getInsightColor(insight.type)}`}
                          >
                            <div className="flex items-start gap-2">
                              {getInsightIcon(insight.type)}
                              <div className="flex-1">
                                <h4 className="text-sm font-semibold text-white mb-1">
                                  {insight.title}
                                </h4>
                                <p className="text-xs text-white/80 mb-2">
                                  {insight.description}
                                </p>
                                {insight.action && (
                                  <Button
                                    variant="outline"
                                    className="text-xs h-6 px-2 border-white/30 text-white hover:bg-white/10"
                                    onClick={() => onActionClick?.(insight.action!)}
                                  >
                                    {insight.action}
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-white/70" />
                    <span className="text-white/70 text-sm">AI is thinking...</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {}
        <div className="relative shrink-0">
        <AnimatePresence>
          {showCommandPalette && (
            <motion.div
              ref={commandPaletteRef}
              className="absolute left-4 right-4 bottom-full mb-2 z-50 rounded-lg border border-white/10 bg-black/90 backdrop-blur-xl shadow-lg overflow-hidden"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              transition={{ duration: 0.15 }}
            >
              <div className="py-1 bg-black/95">
                {COMMAND_SUGGESTIONS.map((suggestion, index) => (
                  <motion.div
                    key={suggestion.prefix}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 text-xs transition-colors cursor-pointer',
                      activeSuggestion === index ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5'
                    )}
                    onClick={() => selectCommandSuggestion(index)}
                  >
                    <div className="w-5 h-5 flex items-center justify-center text-white/60">{suggestion.icon}</div>
                    <div className="font-medium">{suggestion.label}</div>
                    <div className="text-white/40 text-xs ml-1">{suggestion.prefix}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {}
        <div className="p-4 border-t border-white/[0.05] flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="p-2 text-white/40 hover:text-white/90 rounded-lg transition-colors"
              aria-label="Attach file"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <button
              type="button"
              data-command-button
              onClick={() => setShowCommandPalette((p) => !p)}
              className={cn(
                'p-2 rounded-lg transition-colors',
                showCommandPalette ? 'bg-white/10 text-white/90' : 'text-white/40 hover:text-white/90'
              )}
              aria-label="Commands"
            >
              <Command className="w-4 h-4" />
            </button>
          </div>
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your finances or type / for commands..."
            className="flex-1 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40"
            disabled={isLoading}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="gradient-core-accent text-white font-semibold px-4 py-2 shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        </div>
      </CardContent>
    </Card>
  );
}

