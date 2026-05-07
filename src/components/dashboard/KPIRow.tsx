"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { 
  Wallet, 
  DollarSign, 
  CreditCard, 
  PiggyBank 
} from 'lucide-react';

interface KPIData {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface KPIRowProps {
  kpiData: KPIData[];
}

export function KPIRow({ kpiData }: KPIRowProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
      {kpiData.map((kpi, index) => {
        const IconComponent = kpi.icon;
        return (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
          >
            <Card className="!p-4 sm:!p-5">
              <CardContent className="!p-0">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    kpi.color.includes('green') ? 'bg-emerald-500/10' :
                    kpi.color.includes('blue') ? 'bg-blue-500/10' :
                    kpi.color.includes('red') ? 'bg-red-500/10' : 'bg-violet-500/10'
                  }`}>
                    <IconComponent className={`w-4 h-4 ${kpi.color}`} />
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    kpi.trend === 'up' 
                      ? 'bg-emerald-500/10 text-emerald-400' 
                      : 'bg-red-500/10 text-red-400'
                  }`}>
                    {kpi.change}
                  </span>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-semibold text-white mb-0.5">{kpi.value}</p>
                  <p className="text-xs text-white/35">{kpi.title}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}

