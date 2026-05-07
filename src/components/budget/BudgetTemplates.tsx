"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Sparkles, Zap } from 'lucide-react';
import { useBudget } from '@/hooks/useBudget';
import { useNotifications } from '@/contexts/NotificationContext';

interface BudgetTemplate {
  id: string;
  name: string;
  description: string;
  categories: Array<{ categoryId: string; amount: number }>;
}

const templates: BudgetTemplate[] = [
  {
    id: '50-30-20',
    name: '50/30/20 Rule',
    description: '50% Needs, 30% Wants, 20% Savings',
    categories: [
      { categoryId: 'housing', amount: 0.35 },
      { categoryId: 'utilities', amount: 0.10 },
      { categoryId: 'food', amount: 0.05 },
      { categoryId: 'entertainment', amount: 0.20 },
      { categoryId: 'shopping', amount: 0.10 },
      { categoryId: 'savings', amount: 0.20 }
    ]
  },
  {
    id: 'zero-based',
    name: 'Zero-Based Budget',
    description: 'Every dollar assigned to a category',
    categories: [
      { categoryId: 'housing', amount: 0.25 },
      { categoryId: 'utilities', amount: 0.08 },
      { categoryId: 'food', amount: 0.12 },
      { categoryId: 'transportation', amount: 0.10 },
      { categoryId: 'healthcare', amount: 0.08 },
      { categoryId: 'entertainment', amount: 0.10 },
      { categoryId: 'savings', amount: 0.15 },
      { categoryId: 'debt', amount: 0.10 }
    ]
  },
  {
    id: 'envelope',
    name: 'Envelope Method',
    description: 'Traditional cash-based budgeting',
    categories: [
      { categoryId: 'housing', amount: 0.30 },
      { categoryId: 'food', amount: 0.15 },
      { categoryId: 'transportation', amount: 0.12 },
      { categoryId: 'entertainment', amount: 0.08 },
      { categoryId: 'shopping', amount: 0.10 },
      { categoryId: 'savings', amount: 0.15 },
      { categoryId: 'misc', amount: 0.10 }
    ]
  }
];

export function BudgetTemplates({ monthlyIncome }: { monthlyIncome: number }) {
  const { budgetCategories, createBudget } = useBudget();
  const { addNotification } = useNotifications();
  const [applyingTemplate, setApplyingTemplate] = useState<string | null>(null);

  const applyTemplate = async (template: BudgetTemplate) => {
    if (monthlyIncome <= 0) {
      addNotification({
        type: 'warning',
        title: 'Income Required',
        message: 'Please set your monthly income in settings to use templates.'
      });
      return;
    }

    setApplyingTemplate(template.id);
    try {
      const currentMonth = new Date().toISOString().slice(0, 7);
      
      for (const category of template.categories) {
        const categoryData = budgetCategories.find(cat => 
          cat.id === category.categoryId || 
          cat.name.toLowerCase().includes(category.categoryId.toLowerCase())
        );
        
        if (categoryData) {
          const amount = monthlyIncome * category.amount;
          await createBudget(categoryData.id, amount, currentMonth);
        }
      }

      addNotification({
        type: 'success',
        title: 'Template Applied!',
        message: `${template.name} budget template has been applied successfully.`
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Application Failed',
        message: 'Failed to apply budget template. Please try again.'
      });
    } finally {
      setApplyingTemplate(null);
    }
  };

  return (
    <Card className="neon-glass">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Budget Templates
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-white/70 text-sm mb-4">
          Quick-start your budget with proven templates based on your income
        </p>
        <div className="space-y-3">
          {templates.map((template) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="neon-glass p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white font-semibold">{template.name}</h4>
                  <p className="text-white/70 text-sm">{template.description}</p>
                </div>
                <Button
                  onClick={() => applyTemplate(template)}
                  disabled={applyingTemplate === template.id}
                  className="bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 border border-purple-500/30 font-semibold px-4 py-2 rounded-lg flex items-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  {applyingTemplate === template.id ? 'Applying...' : 'Apply'}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

