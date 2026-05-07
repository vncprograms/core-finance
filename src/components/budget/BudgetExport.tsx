"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';
import { useBudget } from '@/hooks/useBudget';
import { useNotifications } from '@/contexts/NotificationContext';

export function BudgetExport() {
  const { budgets, totalBudgeted, totalSpent, totalRemaining } = useBudget();
  const { addNotification } = useNotifications();
  const [exporting, setExporting] = useState(false);

  const exportToCSV = () => {
    setExporting(true);
    try {
      const headers = ['Category', 'Budget', 'Spent', 'Remaining', 'Percentage'];
      const rows = budgets.map(budget => [
        budget.name,
        budget.limit.toFixed(2),
        budget.spent.toFixed(2),
        budget.remaining.toFixed(2),
        budget.percentage.toFixed(1) + '%'
      ]);
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(',')),
        '',
        'Summary',
        `Total Budgeted,${totalBudgeted.toFixed(2)}`,
        `Total Spent,${totalSpent.toFixed(2)}`,
        `Total Remaining,${totalRemaining.toFixed(2)}`
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `budget-export-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      addNotification({
        type: 'success',
        title: 'Export Successful',
        message: 'Budget data exported to CSV successfully!'
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Export Failed',
        message: 'Failed to export budget data. Please try again.'
      });
    } finally {
      setExporting(false);
    }
  };

  const exportToPDF = () => {
    setExporting(true);
    try {
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Budget Report</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #333; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #4f46e5; color: white; }
              .summary { margin-top: 20px; font-weight: bold; }
            </style>
          </head>
          <body>
            <h1>Budget Report - ${new Date().toLocaleDateString()}</h1>
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Budget</th>
                  <th>Spent</th>
                  <th>Remaining</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                ${budgets.map(budget => `
                  <tr>
                    <td>${budget.name}</td>
                    <td>$${budget.limit.toFixed(2)}</td>
                    <td>$${budget.spent.toFixed(2)}</td>
                    <td>$${budget.remaining.toFixed(2)}</td>
                    <td>${budget.percentage.toFixed(1)}%</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="summary">
              <p>Total Budgeted: $${totalBudgeted.toFixed(2)}</p>
              <p>Total Spent: $${totalSpent.toFixed(2)}</p>
              <p>Total Remaining: $${totalRemaining.toFixed(2)}</p>
            </div>
          </body>
        </html>
      `;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.print();
      }
      
      addNotification({
        type: 'success',
        title: 'Export Successful',
        message: 'Budget report ready for printing/saving as PDF!'
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Export Failed',
        message: 'Failed to export budget data. Please try again.'
      });
    } finally {
      setExporting(false);
    }
  };

  if (budgets.length === 0) return null;

  return (
    <Card className="neon-glass">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export Budget Data
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-3">
          <Button
            onClick={exportToCSV}
            disabled={exporting}
            className="flex-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </Button>
          <Button
            onClick={exportToPDF}
            disabled={exporting}
            className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/30 font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2"
          >
            <FileText className="w-4 h-4" />
            {exporting ? 'Exporting...' : 'Export PDF'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

