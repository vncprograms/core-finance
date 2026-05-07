"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { 
  CreditCard, 
  Trash2, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  MoreVertical,
  TrendingUp,
  TrendingDown,
  Calendar,
  Shield
} from 'lucide-react';

interface ConnectedAccount {
  id: string;
  name: string;
  official_name?: string;
  type: string;
  subtype?: string;
  mask?: string;
  balances: {
    available: number | null;
    current: number | null;
    iso_currency_code: string | null;
  };
  lastSync?: string;
}

interface AccountCardProps {
  account: ConnectedAccount;
  showBalances: boolean;
  onDelete: (accountId: string) => void;
  onRefresh: (accountId: string) => void;
  onViewTransactions: (accountId: string) => void;
}

export function AccountCard({ 
  account, 
  showBalances, 
  onDelete, 
  onRefresh, 
  onViewTransactions 
}: AccountCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const formatCurrency = (amount: number | null | undefined) => {
    const value = amount === null || amount === undefined || isNaN(amount) ? 0 : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const getAccountIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'depository':
        return '🏦';
      case 'credit':
        return '💳';
      case 'loan':
        return '🏠';
      case 'investment':
        return '📈';
      default:
        return '💰';
    }
  };

  const getAccountTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'depository':
        return 'text-green-400 bg-green-500/20';
      case 'credit':
        return 'text-blue-400 bg-blue-500/20';
      case 'loan':
        return 'text-purple-400 bg-purple-500/20';
      case 'investment':
        return 'text-orange-400 bg-orange-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getBalanceTrend = () => {
    const current = account.balances?.current || 0;
    const available = account.balances?.available || 0;
    
    if (current > available) {
      return { trend: 'up', color: 'text-green-400', icon: TrendingUp };
    } else if (current < available) {
      return { trend: 'down', color: 'text-red-400', icon: TrendingDown };
    }
    return { trend: 'neutral', color: 'text-gray-400', icon: TrendingUp };
  };

  const trend = getBalanceTrend();
  const TrendIcon = trend.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="relative"
    >
      <Card className="neon-glass p-6 hover:shadow-2xl transition-all duration-300">
        <CardContent className="!p-0">
          {}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="text-3xl">{getAccountIcon(account.type)}</div>
              <div>
                <h3 className="text-white font-semibold text-lg">{account.name}</h3>
                <p className="text-white/60 text-sm">
                  {account.type} ••••{account.mask}
                </p>
                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium mt-1 ${getAccountTypeColor(account.type)}`}>
                  <Shield className="w-3 h-3" />
                  {account.subtype || account.type}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => onRefresh(account.id)}
                className="hover:bg-white/10 text-white/70 hover:text-white"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => onViewTransactions(account.id)}
                className="hover:bg-white/10 text-white/70 hover:text-white"
              >
                <Calendar className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => onDelete(account.id)}
                className="hover:bg-red-500/20 hover:text-red-400 text-white/70"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {}
          {showBalances && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">Available Balance</span>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold text-lg">
                    {formatCurrency(account.balances?.available)}
                  </span>
                  <TrendIcon className={`w-4 h-4 ${trend.color}`} />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-white/70 text-sm">Current Balance</span>
                <span className="text-white/90 font-medium">
                  {formatCurrency(account.balances?.current)}
                </span>
              </div>

              {account.lastSync && (
                <div className="flex items-center justify-between text-xs text-white/50">
                  <span>Last synced</span>
                  <span>{new Date(account.lastSync).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          )}

          {}
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex gap-2">
              <Button
                onClick={() => onViewTransactions(account.id)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white text-sm"
              >
                <Calendar className="w-4 h-4 mr-2" />
                View Transactions
              </Button>
              <Button
                onClick={() => onRefresh(account.id)}
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

