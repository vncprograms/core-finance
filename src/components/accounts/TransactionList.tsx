"use client";

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Transaction } from '@/lib/storage';
import { 
  Search, 
  Filter, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  CreditCard,
  ShoppingBag,
  Utensils,
  Car,
  Home,
  Gamepad2,
  Heart,
  Plane,
  MoreHorizontal
} from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onEditTransaction?: (transaction: Transaction) => void;
  onCategorizeTransaction?: (transaction: Transaction, category: string) => void;
}

export function TransactionList({ 
  transactions, 
  onEditTransaction, 
  onCategorizeTransaction 
}: TransactionListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'name'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'food and drink':
        return <Utensils className="w-4 h-4" />;
      case 'shopping':
        return <ShoppingBag className="w-4 h-4" />;
      case 'transportation':
        return <Car className="w-4 h-4" />;
      case 'entertainment':
        return <Gamepad2 className="w-4 h-4" />;
      case 'healthcare':
        return <Heart className="w-4 h-4" />;
      case 'travel':
        return <Plane className="w-4 h-4" />;
      default:
        return <CreditCard className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'food and drink':
        return 'text-orange-400 bg-orange-500/20';
      case 'shopping':
        return 'text-purple-400 bg-purple-500/20';
      case 'transportation':
        return 'text-blue-400 bg-blue-500/20';
      case 'entertainment':
        return 'text-pink-400 bg-pink-500/20';
      case 'healthcare':
        return 'text-red-400 bg-red-500/20';
      case 'travel':
        return 'text-green-400 bg-green-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Math.abs(amount));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filteredAndSortedTransactions = useMemo(() => {
    const filtered = transactions.filter(transaction => {
      const matchesSearch = transaction.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           transaction.merchant_name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || 
                             transaction.category[0]?.toLowerCase() === selectedCategory.toLowerCase();
      return matchesSearch && matchesCategory;
    });

    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case 'amount':
          comparison = Math.abs(a.amount) - Math.abs(b.amount);
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [transactions, searchTerm, selectedCategory, sortBy, sortOrder]);

  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(transactions.map(t => t.category[0]).filter(Boolean))];
    return uniqueCategories.sort();
  }, [transactions]);

  const totalSpent = useMemo(() => {
    return filteredAndSortedTransactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [filteredAndSortedTransactions]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="neon-glass p-6">
        <CardHeader className="!p-0 mb-6">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white text-xl font-bold flex items-center gap-3">
              <CreditCard className="w-6 h-6 text-blue-400" />
              Transactions ({filteredAndSortedTransactions.length})
            </CardTitle>
            <div className="text-white/70 text-sm">
              Total: {formatCurrency(totalSpent)}
            </div>
          </div>
        </CardHeader>

        <CardContent className="!p-0">
          {}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/50" />
                <Input
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder-white/50"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [newSortBy, newSortOrder] = e.target.value.split('-');
                  setSortBy(newSortBy as 'date' | 'amount' | 'name');
                  setSortOrder(newSortOrder as 'asc' | 'desc');
                }}
                className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="date-desc">Date (Newest)</option>
                <option value="date-asc">Date (Oldest)</option>
                <option value="amount-desc">Amount (Highest)</option>
                <option value="amount-asc">Amount (Lowest)</option>
                <option value="name-asc">Name (A-Z)</option>
                <option value="name-desc">Name (Z-A)</option>
              </select>
            </div>
          </div>

          {}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredAndSortedTransactions.length === 0 ? (
              <div className="text-center py-8">
                <CreditCard className="w-12 h-12 text-white/30 mx-auto mb-4" />
                <p className="text-white/70 text-lg mb-2">No transactions found</p>
                <p className="text-white/50 text-sm">
                  {searchTerm || selectedCategory !== 'all' 
                    ? 'Try adjusting your filters' 
                    : 'Connect your accounts to see transactions'
                  }
                </p>
              </div>
            ) : (
              filteredAndSortedTransactions.map((transaction, index) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getCategoryColor(transaction.category[0] || 'Other')}`}>
                      {getCategoryIcon(transaction.category[0] || 'Other')}
                    </div>
                    
                    <div>
                      <h4 className="text-white font-medium">{transaction.name}</h4>
                      <p className="text-white/60 text-sm">
                        {formatDate(transaction.date)} • {transaction.category[0] || 'Other'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className={`font-semibold ${transaction.amount > 0 ? 'text-red-400' : 'text-green-400'}`}>
                        {transaction.amount > 0 ? '-' : '+'}{formatCurrency(transaction.amount)}
                      </div>
                      <div className="text-white/50 text-xs">
                        {transaction.amount > 0 ? 'Expense' : 'Income'}
                      </div>
                    </div>
                    
                    <Button
                      variant="ghost"
                      onClick={() => onEditTransaction?.(transaction)}
                      className="hover:bg-white/10 text-white/70 hover:text-white"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

