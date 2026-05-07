"use client";

import { BudgetEvaluation } from "@/lib/services/budget-evaluation";
import { motion } from "framer-motion";
import { MapPin, Home, Plane, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";

interface BudgetEvaluationCardProps {
  evaluation: BudgetEvaluation;
  categoryName: string;
  categoryColor?: string;
  onViewDetails?: () => void;
}

export function BudgetEvaluationCard({
  evaluation,
  categoryName,
  categoryColor = "#6B7280",
  onViewDetails
}: BudgetEvaluationCardProps) {
  const hasTravelAdjustment = evaluation.effectiveBudgetAmount !== evaluation.baseBudgetAmount;
  const travelSpendShare = evaluation.spentAmount > 0 
    ? evaluation.travelSpentAmount / evaluation.spentAmount 
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="neon-glass p-4 cursor-pointer hover:bg-white/5 transition-colors"
      onClick={onViewDetails}
    >
      <div className="flex items-start justify-between gap-4">
        {}
        <div className="flex items-center gap-4 flex-1">
          <div 
            className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: categoryColor + '20' }}
          >
            <MapPin className="w-6 h-6" style={{ color: categoryColor }} />
          </div>
          <div className="flex-1">
            <h4 className="text-lg font-semibold text-white">{categoryName}</h4>
            {hasTravelAdjustment && (
              <div className="flex items-center gap-2 mt-1">
                <Plane className="w-3 h-3 text-blue-400" />
                <span className="text-xs text-blue-400">Travel-adjusted</span>
              </div>
            )}
          </div>
        </div>

        {}
        <div className="text-right">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-white/70 text-sm">Spent:</span>
            <span className="text-white font-semibold">
              ${evaluation.spentAmount.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-white/70 text-sm">
              {hasTravelAdjustment ? 'Effective Budget:' : 'Budget:'}
            </span>
            <span className="text-white font-semibold">
              ${evaluation.effectiveBudgetAmount.toFixed(2)}
            </span>
            {hasTravelAdjustment && (
              <span className="text-xs text-white/50 line-through">
                ${evaluation.baseBudgetAmount.toFixed(2)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/70 text-sm">Remaining:</span>
            <span className={`font-semibold ${
              evaluation.remainingAmount >= 0 ? 'text-green-400' : 'text-red-400'
            }`}>
              ${evaluation.remainingAmount.toFixed(2)}
            </span>
          </div>
        </div>

        {}
        <div className="flex flex-col items-center gap-2">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            evaluation.status === 'OVER' ? 'bg-red-500/20' :
            evaluation.status === 'WARNING' ? 'bg-yellow-500/20' :
            'bg-green-500/20'
          }`}>
            {evaluation.status === 'OVER' ? (
              <AlertCircle className="w-6 h-6 text-red-400" />
            ) : evaluation.status === 'WARNING' ? (
              <AlertCircle className="w-6 h-6 text-yellow-400" />
            ) : (
              <CheckCircle className="w-6 h-6 text-green-400" />
            )}
          </div>
          <span className="text-xs text-white/70">{evaluation.status}</span>
        </div>
      </div>

      {}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-white/60 text-xs">Progress</span>
          <span className="text-white text-xs font-semibold">
            {evaluation.percentageUsed.toFixed(0)}%
          </span>
        </div>
        <div className="w-full rounded-full h-2 bg-slate-950/80 border border-slate-700/80 shadow-inner shadow-black/60">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              evaluation.status === 'OVER' ? 'bg-red-400' : 
              evaluation.status === 'WARNING' ? 'bg-yellow-400' : 'bg-green-400'
            }`}
            style={{ width: `${Math.min(evaluation.percentageUsed, 100)}%` }}
          />
        </div>
      </div>

      {}
      {(evaluation.homeSpentAmount > 0 || evaluation.travelSpentAmount > 0) && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4 text-white/70" />
              <span className="text-white/70">Home:</span>
              <span className="text-white font-semibold">
                ${evaluation.homeSpentAmount.toFixed(2)}
              </span>
            </div>
            {evaluation.travelSpentAmount > 0 && (
              <div className="flex items-center gap-2">
                <Plane className="w-4 h-4 text-blue-400" />
                <span className="text-blue-400">Travel:</span>
                <span className="text-blue-400 font-semibold">
                  ${evaluation.travelSpentAmount.toFixed(2)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
