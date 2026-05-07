"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { 
  Target, 
  CreditCard, 
  Bell, 
  Plus,
  TrendingUp,
  Settings
} from 'lucide-react';

interface ActionStripProps {
  onAddGoal?: () => void;
  onAddAccount?: () => void;
  onReviewAlerts?: () => void;
  onAddTransaction?: () => void;
  onViewInsights?: () => void;
  onSettings?: () => void;
}

export function ActionStrip({ 
  onAddGoal, 
  onAddAccount, 
  onReviewAlerts,
  onAddTransaction,
  onViewInsights,
  onSettings
}: ActionStripProps) {
  const actions = [
    {
      label: 'Add Goal',
      icon: Target,
      onClick: onAddGoal,
      primary: true
    },
    {
      label: 'Connect Account',
      icon: CreditCard,
      onClick: onAddAccount,
      primary: false
    },
    {
      label: 'Insights',
      icon: TrendingUp,
      onClick: onViewInsights,
      primary: false
    },
    {
      label: 'Settings',
      icon: Settings,
      onClick: onSettings,
      primary: false
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <div className="flex flex-wrap gap-2 sm:gap-3">
        {actions.map((action, index) => {
          const IconComponent = action.icon;
          return (
            <motion.button
              key={action.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              onClick={action.onClick}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                action.primary
                  ? 'text-white bg-gradient-to-r from-blue-600 to-violet-600 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-[1.02]'
                  : 'text-white/60 bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] hover:text-white hover:border-white/[0.1]'
              }`}
            >
              <IconComponent className="w-3.5 h-3.5" />
              {action.label}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

