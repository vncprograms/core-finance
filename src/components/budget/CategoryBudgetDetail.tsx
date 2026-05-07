"use client";

import { BudgetEvaluation } from "@/lib/services/budget-evaluation";
import { motion } from "framer-motion";
import { X, Home, Plane, TrendingUp, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface CategoryBudgetDetailProps {
  evaluation: BudgetEvaluation;
  categoryName: string;
  categoryDescription?: string;
  categoryColor?: string;
  onClose: () => void;
}

export function CategoryBudgetDetail({
  evaluation,
  categoryName,
  categoryDescription,
  categoryColor = "#6B7280",
  onClose
}: CategoryBudgetDetailProps) {
  const hasTravelAdjustment = evaluation.effectiveBudgetAmount !== evaluation.baseBudgetAmount;
  const travelSpendShare = evaluation.spentAmount > 0 
    ? evaluation.travelSpentAmount / evaluation.spentAmount 
    : 0;
  const homeSpendShare = 1 - travelSpendShare;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="neon-glass max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: categoryColor + '20' }}
              >
                <TrendingUp className="w-6 h-6" style={{ color: categoryColor }} />
              </div>
              <div>
                <CardTitle className="text-white">{categoryName}</CardTitle>
                {categoryDescription && (
                  <p className="text-white/70 text-sm mt-1">{categoryDescription}</p>
                )}
              </div>
            </div>
            <Button
              onClick={onClose}
              variant="secondary"
              className="px-3 py-2 bg-white/5 border-white/20 text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {}
          <div className="grid grid-cols-2 gap-4">
            <div className="neon-glass p-4 rounded-lg">
              <div className="text-white/70 text-sm mb-1">Base Budget</div>
              <div className="text-2xl font-bold text-white">
                ${evaluation.baseBudgetAmount.toFixed(2)}
              </div>
            </div>
            <div className="neon-glass p-4 rounded-lg">
              <div className="text-white/70 text-sm mb-1">Effective Budget</div>
              <div className="text-2xl font-bold text-white">
                ${evaluation.effectiveBudgetAmount.toFixed(2)}
              </div>
              {hasTravelAdjustment && (
                <div className="text-xs text-blue-400 mt-1 flex items-center gap-1">
                  <Plane className="w-3 h-3" />
                  Travel-adjusted
                </div>
              )}
            </div>
          </div>

          {}
          <div className="neon-glass p-4 rounded-lg">
            <h3 className="text-white font-semibold mb-4">Spending Breakdown</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Home className="w-4 h-4 text-white/70" />
                  <span className="text-white/70">Home Spending</span>
                </div>
                <div className="text-white font-semibold">
                  ${evaluation.homeSpentAmount.toFixed(2)}
                  {evaluation.spentAmount > 0 && (
                    <span className="text-white/50 text-sm ml-2">
                      ({Math.round(homeSpendShare * 100)}%)
                    </span>
                  )}
                </div>
              </div>
              {evaluation.travelSpentAmount > 0 && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Plane className="w-4 h-4 text-blue-400" />
                    <span className="text-blue-400">Travel Spending</span>
                  </div>
                  <div className="text-blue-400 font-semibold">
                    ${evaluation.travelSpentAmount.toFixed(2)}
                    {evaluation.spentAmount > 0 && (
                      <span className="text-blue-400/50 text-sm ml-2">
                        ({Math.round(travelSpendShare * 100)}%)
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-white font-semibold">Total Spent</span>
                <span className="text-white font-bold text-xl">
                  ${evaluation.spentAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {}
          <div className="grid grid-cols-2 gap-4">
            <div className="neon-glass p-4 rounded-lg">
              <div className="text-white/70 text-sm mb-1">Remaining</div>
              <div className={`text-2xl font-bold ${
                evaluation.remainingAmount >= 0 ? 'text-green-400' : 'text-red-400'
              }`}>
                ${evaluation.remainingAmount.toFixed(2)}
              </div>
            </div>
            <div className="neon-glass p-4 rounded-lg">
              <div className="text-white/70 text-sm mb-1">Status</div>
              <div className={`text-xl font-bold ${
                evaluation.status === 'OVER' ? 'text-red-400' :
                evaluation.status === 'WARNING' ? 'text-yellow-400' :
                'text-green-400'
              }`}>
                {evaluation.status}
              </div>
              <div className="text-white/70 text-sm mt-1">
                {evaluation.percentageUsed.toFixed(1)}% used
              </div>
            </div>
          </div>

          {}
          {hasTravelAdjustment && (
            <div className="neon-glass p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-blue-400 font-semibold mb-1">Why was this adjusted?</h4>
                  <p className="text-white/80 text-sm">
                    You spent ${evaluation.travelSpentAmount.toFixed(2)} ({Math.round(travelSpendShare * 100)}%) 
                    while traveling this month. Your effective budget was adjusted to account for 
                    higher costs in travel locations (multiplier: {evaluation.locationMultiplier.toFixed(2)}x).
                  </p>
                </div>
              </div>
            </div>
          )}

          {}
          <div className="neon-glass p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/70 text-sm">Budget Progress</span>
              <span className="text-white font-semibold">
                {evaluation.percentageUsed.toFixed(1)}%
              </span>
            </div>
            <div className="w-full rounded-full h-3 bg-slate-950/80 border border-slate-700/80 shadow-inner shadow-black/60">
              <div 
                className={`h-3 rounded-full transition-all duration-300 ${
                  evaluation.status === 'OVER' ? 'bg-red-400' : 
                  evaluation.status === 'WARNING' ? 'bg-yellow-400' : 'bg-green-400'
                }`}
                style={{ width: `${Math.min(evaluation.percentageUsed, 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-white/60">
              <span>$0</span>
              <span>${evaluation.effectiveBudgetAmount.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </motion.div>
    </motion.div>
  );
}
