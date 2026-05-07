"use client";
import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Calendar, DollarSign, Edit, Trash2, CheckCircle, AlertCircle, Clock, Bell } from "lucide-react";

interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  isPaid: boolean;
  isRecurring: boolean;
  frequency: 'monthly' | 'quarterly' | 'yearly' | 'weekly' | 'biweekly';
  lastPaid?: string;
  nextDue?: string;
  isSuggested?: boolean;
  confidence?: number;
}

interface BillCardProps {
  bill: Bill;
  onTogglePaid: (billId: string) => void;
  onEdit: (bill: Bill) => void;
  onDelete: (billId: string) => void;
  onSetReminder: (billId: string) => void;
  onAdoptSuggested?: (bill: Bill) => void;
}

export function BillCard({ bill, onTogglePaid, onEdit, onDelete, onSetReminder, onAdoptSuggested }: BillCardProps) {
  const getDaysUntilDue = () => {
    const today = new Date();
    const due = new Date(bill.dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusColor = () => {
    const daysUntilDue = getDaysUntilDue();
    
    if (bill.isPaid) return 'text-green-400 bg-green-500/20 border-green-500/30';
    if (daysUntilDue < 0) return 'text-red-400 bg-red-500/20 border-red-500/30';
    if (daysUntilDue <= 3) return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
    return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
  };

  const getStatusText = () => {
    const daysUntilDue = getDaysUntilDue();
    
    if (bill.isPaid) return 'Paid';
    if (daysUntilDue < 0) return `Overdue by ${Math.abs(daysUntilDue)} days`;
    if (daysUntilDue === 0) return 'Due today';
    if (daysUntilDue === 1) return 'Due tomorrow';
    return `Due in ${daysUntilDue} days`;
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'utilities': return '⚡';
      case 'insurance': return '🛡️';
      case 'health & fitness': return '💪';
      case 'taxes': return '📋';
      case 'entertainment': return '🎬';
      case 'housing': return '🏠';
      case 'debt': return '💳';
      case 'shopping': return '🛒';
      default: return '📄';
    }
  };

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case 'weekly': return 'text-cyan-400 bg-cyan-500/20';
      case 'biweekly': return 'text-sky-400 bg-sky-500/20';
      case 'monthly': return 'text-blue-400 bg-blue-500/20';
      case 'quarterly': return 'text-purple-400 bg-purple-500/20';
      case 'yearly': return 'text-orange-400 bg-orange-500/20';
      default: return 'text-zinc-300 bg-zinc-500/20';
    }
  };

  const daysUntilDue = getDaysUntilDue();
  const isUrgent = daysUntilDue <= 3 && !bill.isPaid;
  const isOverdue = daysUntilDue < 0 && !bill.isPaid;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
    >
      <Card className={`neon-glass p-4 hover:shadow-2xl transition-all duration-300 ${
        bill.isSuggested ? 'border-violet-500/35 ring-1 ring-violet-500/15' : ''
      } ${isUrgent ? 'border-yellow-500/30' : isOverdue ? 'border-red-500/30' : ''}`}>
        <CardContent className="!p-0">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="text-2xl">{getCategoryIcon(bill.category)}</div>
              <div>
                <h3 className="text-white font-medium">{bill.name}</h3>
                <p className="text-white/60 text-sm">
                  {bill.category}
                  {bill.isSuggested && bill.confidence != null && (
                    <span className="ml-2 text-violet-300/90">· {bill.confidence}% match</span>
                  )}
                </p>
                {bill.isSuggested && (
                  <Badge className="text-[10px] px-2 py-0.5 mt-1 border border-violet-400/30 bg-violet-500/15 text-violet-200">
                    From your bank (not saved yet)
                  </Badge>
                )}
                {bill.isRecurring && (
                  <Badge className={`text-xs px-2 py-1 mt-1 ${getFrequencyColor(bill.frequency)}`}>
                    {bill.frequency}
                  </Badge>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge className={`text-xs font-semibold px-3 py-1 ${getStatusColor()}`}>
                {getStatusText()}
              </Badge>
              {!bill.isSuggested && (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => onEdit(bill)}
                    className="hover:bg-white/10 text-zinc-200"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => onDelete(bill.id)}
                    className="hover:bg-red-500/20 hover:text-red-400 text-zinc-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-white font-semibold text-lg">
                ${bill.amount.toFixed(2)}
              </span>
              <span className="text-white/70 text-sm">
                Due: {new Date(bill.dueDate).toLocaleDateString()}
              </span>
            </div>

            {bill.lastPaid && (
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="text-white/70">
                  Last paid: {new Date(bill.lastPaid).toLocaleDateString()}
                </span>
              </div>
            )}

            {isUrgent && !bill.isPaid && (
              <div className="flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <AlertCircle className="w-4 h-4 text-yellow-400" />
                <span className="text-yellow-400 text-sm">
                  {daysUntilDue === 0 ? 'Due today!' : `Due in ${daysUntilDue} day${daysUntilDue === 1 ? '' : 's'}!`}
                </span>
              </div>
            )}

            {isOverdue && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <span className="text-red-400 text-sm">
                  Overdue by {Math.abs(daysUntilDue)} day{Math.abs(daysUntilDue) === 1 ? '' : 's'}!
                </span>
              </div>
            )}

            <div className="flex gap-2">
              {bill.isSuggested ? (
                <Button
                  onClick={() => onAdoptSuggested?.(bill)}
                  className="flex-1 gradient-core-accent font-semibold"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Save as bill
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => onTogglePaid(bill.id)}
                    className={`flex-1 ${
                      bill.isPaid 
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30' 
                        : 'gradient-core-accent font-semibold'
                    }`}
                  >
                    {bill.isPaid ? (
                      <>
                        <Clock className="w-4 h-4 mr-1" />
                        Mark Unpaid
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Mark Paid
                      </>
                    )}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => onSetReminder(bill.id)}
                    className="bg-white/5 border-white/20 text-white hover:bg-white/10"
                  >
                    <Bell className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

