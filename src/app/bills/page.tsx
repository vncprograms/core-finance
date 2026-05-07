"use client";
import { AuthGuard } from "@/components/AuthGuard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { 
  Calendar, 
  CreditCard, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  Plus,
  ChevronLeft,
  ChevronRight,
  Download
} from "lucide-react";
import { useState, useEffect, useCallback, useMemo } from "react";
import { BillCard } from "@/components/bills/BillCard";
import { BillInsights } from "@/components/bills/BillInsights";
import { useNotifications } from "@/contexts/NotificationContext";
import { useAuth } from "@/contexts/AuthContext";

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

function apiBillToUI(b: {
  id: string;
  name: string;
  amount: number;
  due_date: string;
  next_due_date?: string | null;
  category?: string | null;
  is_paid?: boolean;
  is_recurring?: boolean;
  frequency?: string | null;
  last_paid_date?: string | null;
  is_suggested?: boolean;
  confidence?: number;
}): Bill {
  const freqRaw = (b.frequency || 'monthly').toLowerCase();
  const freq: Bill['frequency'] =
    freqRaw === 'weekly' || freqRaw === 'biweekly' || freqRaw === 'quarterly' || freqRaw === 'yearly'
      ? (freqRaw as Bill['frequency'])
      : 'monthly';
  return {
    id: b.id,
    name: b.name,
    amount: Number(b.amount),
    dueDate: b.due_date,
    category: b.category || 'Other',
    isPaid: !!b.is_paid,
    isRecurring: !!b.is_recurring,
    frequency: freq,
    lastPaid: b.last_paid_date || undefined,
    nextDue: b.next_due_date || undefined,
    isSuggested: !!b.is_suggested,
    confidence: typeof b.confidence === 'number' ? b.confidence : undefined,
  };
}

export default function BillsPage() {
  const { addNotification } = useNotifications();
  const { session } = useAuth();
  const [bills, setBills] = useState<Bill[]>([]);
  const [suggestedBills, setSuggestedBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBillId, setEditingBillId] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showInsights, setShowInsights] = useState(true);
  const [newBill, setNewBill] = useState<{
    name: string;
    amount: number;
    dueDate: string;
    category: string;
    isRecurring: boolean;
    frequency: Bill['frequency'];
  }>({
    name: '',
    amount: 0,
    dueDate: '',
    category: 'Utilities',
    isRecurring: true,
    frequency: 'monthly',
  });

  const fetchBills = useCallback(async () => {
    if (!session?.access_token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch('/api/bills', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load bills');
      setBills((data.bills || []).map(apiBillToUI));
      setSuggestedBills((data.suggested_bills || []).map(apiBillToUI));
    } catch (e) {
      console.error('Bills fetch error:', e);
      addNotification({
        type: 'error',
        title: 'Could not load bills',
        message: e instanceof Error ? e.message : 'Please try again.',
      });
      setBills([]);
      setSuggestedBills([]);
    } finally {
      setLoading(false);
    }
  }, [session?.access_token, addNotification]);

  useEffect(() => {
    if (session?.access_token) {
      setLoading(true);
      fetchBills();
    } else {
      setLoading(false);
      setBills([]);
      setSuggestedBills([]);
    }
  }, [session?.access_token, fetchBills]);

  const handleEditBill = (bill: Bill) => {
    setNewBill({
      name: bill.name,
      amount: bill.amount,
      dueDate: bill.dueDate,
      category: bill.category,
      isRecurring: bill.isRecurring,
      frequency: bill.frequency || 'monthly',
    });
    setEditingBillId(bill.id);
    setShowAddForm(true);
  };

  const handleAdoptSuggested = (bill: Bill) => {
    const f: Bill['frequency'] =
      bill.frequency === 'weekly' ||
      bill.frequency === 'biweekly' ||
      bill.frequency === 'quarterly' ||
      bill.frequency === 'yearly'
        ? bill.frequency
        : 'monthly';
    setNewBill({
      name: bill.name,
      amount: bill.amount,
      dueDate: bill.dueDate,
      category: bill.category || 'Other',
      isRecurring: true,
      frequency: f,
    });
    setEditingBillId(null);
    setShowAddForm(true);
  };

  const handleSetReminder = (billId: string) => {
    const bill = bills.find(b => b.id === billId);
    if (bill) {
      addNotification({
        type: 'info',
        title: 'Reminder Set',
        message: `Reminder set for ${bill.name} due on ${bill.dueDate}`
      });
    }
  };

  const handleMarkAsPaid = async (billId: string) => {
    const bill = bills.find(b => b.id === billId);
    if (!bill || !session?.access_token) return;
    const nextDue = bill.isRecurring ? calculateNextDue(bill.dueDate, bill.frequency || 'monthly') : undefined;
    const lastPaid = new Date().toISOString().split('T')[0];
    try {
      const res = await fetch(`/api/bills/${billId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          is_paid: !bill.isPaid,
          last_paid_date: !bill.isPaid ? lastPaid : null,
          next_due_date: !bill.isPaid && nextDue ? nextDue : (bill.nextDue ?? bill.dueDate),
          due_date: !bill.isPaid && nextDue ? nextDue : bill.dueDate,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Update failed');
      setBills(prev => prev.map(b =>
        b.id === billId
          ? {
              ...b,
              isPaid: !b.isPaid,
              lastPaid: !b.isPaid ? lastPaid : undefined,
              nextDue: !b.isPaid && nextDue ? nextDue : b.nextDue,
              dueDate: !b.isPaid && nextDue ? nextDue : b.dueDate,
            }
          : b
      ));
      addNotification({
        type: 'success',
        title: !bill.isPaid ? 'Bill marked as paid' : 'Bill marked unpaid',
        message: !bill.isPaid ? 'Bill has been marked as paid.' : 'Bill has been marked unpaid.',
      });
    } catch (e) {
      addNotification({
        type: 'error',
        title: 'Update failed',
        message: e instanceof Error ? e.message : 'Could not update bill.',
      });
    }
  };

  const calculateNextDue = (currentDue: string, frequency: string): string => {
    const dueDate = new Date(currentDue);
    const nextDue = new Date(dueDate);
    
    switch (frequency) {
      case 'monthly':
        nextDue.setMonth(nextDue.getMonth() + 1);
        break;
      case 'quarterly':
        nextDue.setMonth(nextDue.getMonth() + 3);
        break;
      case 'yearly':
        nextDue.setFullYear(nextDue.getFullYear() + 1);
        break;
    }
    
    return nextDue.toISOString().split('T')[0];
  };

  const handleExportBills = (format: 'csv' | 'json') => {
    try {
      if (format === 'csv') {
        const csvContent = generateBillsCSV(bills);
        downloadFile(csvContent, 'bills.csv', 'text/csv');
      } else if (format === 'json') {
        const jsonContent = JSON.stringify(bills, null, 2);
        downloadFile(jsonContent, 'bills.json', 'application/json');
      }
    } catch (error) {
      console.error('Export failed:', error);
      addNotification({
        type: 'error',
        title: 'Export Failed',
        message: 'Failed to export bills. Please try again.'
      });
    }
  };

  const generateBillsCSV = (bills: Bill[]) => {
    const headers = ['Name', 'Amount', 'Due Date', 'Category', 'Status', 'Frequency', 'Last Paid', 'Next Due'];
    const rows = bills.map(bill => [
      bill.name,
      bill.amount,
      bill.dueDate,
      bill.category,
      bill.isPaid ? 'Paid' : 'Unpaid',
      bill.isRecurring ? bill.frequency : 'One-time',
      bill.lastPaid || '',
      bill.nextDue || ''
    ]);
    
    return [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  const handleAddBill = async () => {
    if (!newBill.name || !newBill.amount || !newBill.dueDate) {
      addNotification({
        type: 'warning',
        title: 'Missing information',
        message: 'Please fill in name, amount, and due date.',
      });
      return;
    }
    if (!session?.access_token) return;

    const payload = {
      name: newBill.name,
      amount: newBill.amount,
      dueDate: newBill.dueDate,
      category: newBill.category,
      isRecurring: newBill.isRecurring,
      frequency: newBill.frequency,
    };

    try {
      if (editingBillId) {
        const res = await fetch(`/api/bills/${editingBillId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify({
            name: payload.name,
            amount: payload.amount,
            due_date: payload.dueDate,
            category: payload.category,
            is_recurring: payload.isRecurring,
            frequency: payload.frequency,
            next_due_date: payload.dueDate,
          }),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Update failed');
        addNotification({ type: 'success', title: 'Bill updated', message: 'Changes saved.' });
      } else {
        const res = await fetch('/api/bills', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to add bill');
        addNotification({ type: 'success', title: 'Bill added', message: 'Bill has been added.' });
      }
      setNewBill({ name: '', amount: 0, dueDate: '', category: 'Utilities', isRecurring: true, frequency: 'monthly' });
      setShowAddForm(false);
      setEditingBillId(null);
      fetchBills();
    } catch (e) {
      addNotification({
        type: 'error',
        title: editingBillId ? 'Update failed' : 'Could not add bill',
        message: e instanceof Error ? e.message : 'Please try again.',
      });
    }
  };


  const deleteBill = async (billId: string) => {
    if (!confirm('Are you sure you want to delete this bill?')) return;
    if (!session?.access_token) return;
    try {
      const res = await fetch(`/api/bills/${billId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Delete failed');
      setBills(prev => prev.filter(bill => bill.id !== billId));
      addNotification({ type: 'success', title: 'Bill deleted', message: 'Bill has been removed.' });
    } catch (e) {
      addNotification({
        type: 'error',
        title: 'Could not delete bill',
        message: e instanceof Error ? e.message : 'Please try again.',
      });
    }
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusColor = (bill: Bill) => {
    const daysUntilDue = getDaysUntilDue(bill.dueDate);
    
    if (bill.isPaid) return 'text-green-400 bg-green-500/20 border-green-500/30';
    if (daysUntilDue < 0) return 'text-red-400 bg-red-500/20 border-red-500/30';
    if (daysUntilDue <= 3) return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
    return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
  };

  const getStatusText = (bill: Bill) => {
    const daysUntilDue = getDaysUntilDue(bill.dueDate);
    
    if (bill.isPaid) return 'Paid';
    if (daysUntilDue < 0) return `Overdue by ${Math.abs(daysUntilDue)} days`;
    if (daysUntilDue === 0) return 'Due today';
    if (daysUntilDue === 1) return 'Due tomorrow';
    return `Due in ${daysUntilDue} days`;
  };

  const calendarBills = useMemo(() => [...bills, ...suggestedBills], [bills, suggestedBills]);

  const totalBills = bills.length;
  const paidBills = bills.filter(bill => bill.isPaid).length;
  const unpaidBills = totalBills - paidBills;
  const totalAmount = bills.reduce((sum, bill) => sum + bill.amount, 0);
  const paidAmount = bills.filter(bill => bill.isPaid).reduce((sum, bill) => sum + bill.amount, 0);
  const unpaidAmount = totalAmount - paidAmount;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500/30 border-t-blue-500" />
          <p className="text-white/50 text-sm">Loading bills...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen px-4 sm:px-6 py-8">
        <div className="mx-auto max-w-5xl">
            <div className="space-y-6">
              {}
              <motion.div 
                initial={{ opacity: 0, y: 12 }} 
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-start mb-8"
              >
                <div>
                  <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight mb-1">Bills & Payments</h1>
                  <p className="text-white/40 text-xs sm:text-sm">Track and manage your recurring bills</p>
                </div>
                <div className="flex gap-3">
                  <div className="relative group">
                    <button className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all duration-200">
                      <Download className="w-5 h-5 text-white/70" />
                    </button>
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white/10 backdrop-blur-lg border border-white/20 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
                      <div className="p-2">
                        <button
                          onClick={() => handleExportBills('csv')}
                          className="w-full text-left px-3 py-2 text-white hover:bg-white/10 rounded-lg transition-all duration-200"
                        >
                          Export as CSV
                        </button>
                        <button
                          onClick={() => handleExportBills('json')}
                          className="w-full text-left px-3 py-2 text-white hover:bg-white/10 rounded-lg transition-all duration-200"
                        >
                          Export as JSON
                        </button>
                      </div>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setShowInsights(!showInsights)}
                    variant="secondary"
                    className="bg-white/5 border-white/20 text-white hover:bg-white/10"
                  >
                    <DollarSign className="w-5 h-5 mr-2" />
                    {showInsights ? 'Hide' : 'Show'} Insights
                  </Button>
                  <Button 
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="gradient-core-accent font-semibold px-6 py-3"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Bill
                  </Button>
                </div>
              </motion.div>

              {}
              {showAddForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="neon-glass p-6 mb-8" style={{
                    background: `
                      radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.1), transparent 60%),
                      linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
                    `,
                    backdropFilter: 'blur(25px)',
                    WebkitBackdropFilter: 'blur(25px)',
                    border: '1px solid rgba(59, 130, 246, 0.4)',
                    borderRadius: '16px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.2), inset 0 1px 0 rgba(255,255,255,0.15)'
                  }}>
                  <h3 className="text-xl font-semibold text-white mb-4">{editingBillId ? 'Edit bill' : 'Add new bill'}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white/70 text-sm mb-2">Bill Name</label>
                      <input
                        type="text"
                        value={newBill.name}
                        onChange={(e) => setNewBill({ ...newBill, name: e.target.value })}
                        placeholder="e.g., Electricity Bill"
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-white/70 text-sm mb-2">Amount</label>
                      <input
                        type="number"
                        value={newBill.amount}
                        onChange={(e) => setNewBill({ ...newBill, amount: Number(e.target.value) })}
                        placeholder="0.00"
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-white/70 text-sm mb-2">Due Date</label>
                      <input
                        type="date"
                        value={newBill.dueDate}
                        onChange={(e) => setNewBill({ ...newBill, dueDate: e.target.value })}
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-white/70 text-sm mb-2">Category</label>
                      <select
                        value={newBill.category}
                        onChange={(e) => setNewBill({ ...newBill, category: e.target.value })}
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        style={{ colorScheme: 'dark' }}
                      >
                        <option value="Utilities" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Utilities</option>
                        <option value="Insurance" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Insurance</option>
                        <option value="Health & Fitness" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Health & Fitness</option>
                        <option value="Taxes" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Taxes</option>
                        <option value="Entertainment" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Entertainment</option>
                        <option value="Other" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-white/70 text-sm mb-2">Frequency</label>
                      <select
                        value={newBill.frequency}
                        onChange={(e) => setNewBill({ ...newBill, frequency: e.target.value as Bill['frequency'] })}
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        style={{ colorScheme: 'dark' }}
                      >
                        <option value="weekly" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Weekly</option>
                        <option value="biweekly" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Bi-weekly</option>
                        <option value="monthly" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Monthly</option>
                        <option value="quarterly" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Quarterly</option>
                        <option value="yearly" style={{ backgroundColor: '#0B0F14', color: '#E6EDF3' }}>Yearly</option>
                      </select>
                    </div>
                    <div className="flex items-end gap-2">
                      <Button
                        onClick={handleAddBill}
                        className="gradient-core-accent text-white font-semibold px-4 py-2 rounded-lg flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        {editingBillId ? 'Save changes' : 'Add bill'}
                      </Button>
                      <Button
                        onClick={() => { setShowAddForm(false); setEditingBillId(null); setNewBill({ name: '', amount: 0, dueDate: '', category: 'Utilities', isRecurring: true, frequency: 'monthly' }); }}
                        variant="secondary"
                        className="px-4 py-2 bg-white/5 border-white/20 text-white hover:bg-white/10"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {}
              {showInsights && (
                <BillInsights bills={bills} />
              )}

              {suggestedBills.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-violet-500/25 bg-violet-500/[0.06] p-6"
                >
                  <h2 className="text-lg font-semibold text-white mb-1">Detected from your bank</h2>
                  <p className="text-sm text-white/50 mb-4">
                    Same-day duplicate charges are merged so recurring bills show up reliably. Save any row to track it here and in your dashboard.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {suggestedBills.map((bill) => (
                      <BillCard
                        key={bill.id}
                        bill={bill}
                        onTogglePaid={handleMarkAsPaid}
                        onEdit={handleEditBill}
                        onDelete={deleteBill}
                        onSetReminder={handleSetReminder}
                        onAdoptSuggested={handleAdoptSuggested}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-8"
              >
                <Card className="neon-glass p-8 hover:shadow-2xl transition-all duration-300">
                  <CardHeader className="!p-0 mb-8">
                    <CardTitle className="text-white text-2xl font-bold flex items-center gap-3">
                      <Calendar className="w-7 h-7 text-blue-400" />
                      Bill Calendar
                    </CardTitle>
                    <p className="text-white/90 text-lg mt-2">View and manage your bills by date</p>
                  </CardHeader>
                  <CardContent className="!p-0">
                    <div className="space-y-4">
                      {}
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-white text-lg font-normal">
                            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                          </h3>
                          <p className="text-white/60 text-sm">
                            {calendarBills.filter(bill => {
                              const dueDate = new Date(bill.dueDate);
                              return dueDate.getMonth() === currentDate.getMonth() && 
                                     dueDate.getFullYear() === currentDate.getFullYear();
                            }).length} bills due this month
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                          >
                            <ChevronLeft className="w-4 h-4 text-white/60" />
                          </button>
                          <button
                            onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                          >
                            <ChevronRight className="w-4 h-4 text-white/60" />
                          </button>
                        </div>
                      </div>

                      {}
                      <div className="flex items-center justify-center gap-6 mb-4 p-3 bg-white/5 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-green-400"></div>
                          <span className="text-white/70 text-sm">Paid Bills</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-red-400"></div>
                          <span className="text-white/70 text-sm">Unpaid Bills</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-orange-400"></div>
                          <span className="text-white/70 text-sm">Days with Bills</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                          <span className="text-white/70 text-sm">Click to Toggle</span>
                        </div>
                      </div>

                      {}
                      <div className="grid grid-cols-7 gap-1">
                        {}
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                          <div key={day} className="p-2 text-center text-sm font-medium text-white/60">
                            {day}
                          </div>
                        ))}

                        {}
                        {Array.from({ length: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate() }, (_, i) => {
                          const day = i + 1;
                          const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                          const isToday = date.toDateString() === new Date().toDateString();
                          const isSelected = selectedDate?.toDateString() === date.toDateString();
                          const dayBills = calendarBills.filter(bill => {
                            const dueDate = new Date(bill.dueDate);
                            return dueDate.getDate() === day && 
                                   dueDate.getMonth() === currentDate.getMonth() && 
                                   dueDate.getFullYear() === currentDate.getFullYear();
                          });

                          return (
                            <button
                              key={day}
                              onClick={() => setSelectedDate(date)}
                              className={`p-2 text-center text-sm rounded-lg transition-all duration-200 min-h-[80px] flex flex-col items-center justify-start relative ${
                                isSelected
                                  ? 'bg-white/20 text-white border-2 border-blue-400'
                                  : isToday
                                  ? 'bg-blue-500/20 text-blue-300 border border-blue-400/50'
                                  : dayBills.length > 0
                                  ? 'bg-orange-500/10 text-white border border-orange-400/30 hover:bg-orange-500/20'
                                  : 'hover:bg-white/10 text-white/80'
                              }`}
                            >
                              <span className="font-medium text-base">{day}</span>
                              {dayBills.length > 0 && (
                                <div className="flex flex-col gap-1 mt-2 w-full">
                                  {dayBills.slice(0, 3).map(bill => (
                                    <div
                                      key={bill.id}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (bill.isSuggested) handleAdoptSuggested(bill);
                                        else handleMarkAsPaid(bill.id);
                                      }}
                                      className={`text-xs px-2 py-1 rounded-full font-medium transition-all duration-200 hover:scale-105 cursor-pointer ${
                                        bill.isSuggested
                                          ? 'bg-violet-500/25 text-violet-100 border border-dashed border-violet-400/40 hover:bg-violet-500/35'
                                          : bill.isPaid 
                                          ? 'bg-green-500/20 text-green-300 border border-green-400/30 hover:bg-green-500/30' 
                                          : 'bg-red-500/20 text-red-300 border border-red-400/30 hover:bg-red-500/30'
                                      }`}
                                      title={
                                        bill.isSuggested
                                          ? `Suggested bill — click to save: ${bill.name} ($${bill.amount.toFixed(2)})`
                                          : `Click to mark as ${bill.isPaid ? 'unpaid' : 'paid'} - ${bill.name} - $${bill.amount.toFixed(2)}`
                                      }
                                    >
                                      {bill.name.length > 8 ? bill.name.substring(0, 8) + '...' : bill.name}
                                    </div>
                                  ))}
                                  {dayBills.length > 3 && (
                                    <div className="text-xs text-white/60 bg-white/10 rounded-full px-2 py-1">
                                      +{dayBills.length - 3} more
                                    </div>
                                  )}
                                </div>
                              )}
                              {dayBills.length === 0 && (
                                <div className="mt-2 text-white/30 text-xs">
                                  No bills
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {}
                      {selectedDate && (
                        <div className="mt-6 p-4 bg-white/5 rounded-lg">
                          <h4 className="text-white font-normal mb-3">
                            Bills due on {selectedDate.toLocaleDateString()}
                          </h4>
                          <div className="space-y-2">
                            {calendarBills
                              .filter(bill => {
                                const dueDate = new Date(bill.dueDate);
                                return dueDate.getDate() === selectedDate.getDate() && 
                                       dueDate.getMonth() === selectedDate.getMonth() &&
                                       dueDate.getFullYear() === selectedDate.getFullYear();
                              })
                              .map(bill => (
                                <div key={bill.id} className={`flex items-center justify-between p-3 rounded-lg border ${
                                  bill.isSuggested ? 'bg-violet-500/10 border-violet-400/25' : 'bg-white/5 border-white/10'
                                }`}>
                                  <div className="flex items-center gap-3">
                                    <div className={`w-3 h-3 rounded-full ${
                                      bill.isSuggested ? 'bg-violet-400' : bill.isPaid ? 'bg-green-400' : 'bg-red-400'
                                    }`}></div>
                                    <div>
                                      <span className="text-white font-normal">{bill.name}</span>
                                      <p className="text-white/60 text-sm">${bill.amount.toFixed(2)}</p>
                                      {bill.isSuggested && (
                                        <p className="text-[10px] text-violet-200/80 mt-0.5">Suggested — save to keep</p>
                                      )}
                                    </div>
                                  </div>
                                  {bill.isSuggested ? (
                                    <button
                                      type="button"
                                      onClick={() => handleAdoptSuggested(bill)}
                                      className="px-3 py-1 text-xs font-semibold rounded-full bg-violet-500/25 text-violet-100 border border-violet-400/35 hover:bg-violet-500/35"
                                    >
                                      Save as bill
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleMarkAsPaid(bill.id)}
                                      className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-200 ${
                                        bill.isPaid 
                                          ? 'bg-red-500/20 text-red-300 border border-red-400/30 hover:bg-red-500/30' 
                                          : 'bg-green-500/20 text-green-300 border border-green-400/30 hover:bg-green-500/30'
                                      }`}
                                    >
                                      {bill.isPaid ? 'Mark Unpaid' : 'Mark Paid'}
                                    </button>
                                  )}
                                </div>
                              ))}
                            {calendarBills.filter(bill => {
                              const dueDate = new Date(bill.dueDate);
                              return dueDate.getDate() === selectedDate.getDate() && 
                                     dueDate.getMonth() === selectedDate.getMonth() &&
                                     dueDate.getFullYear() === selectedDate.getFullYear();
                            }).length === 0 && (
                              <p className="text-white/50 text-sm">No bills due on this date</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mb-8"
              >
                <Card className="neon-glass p-8 hover:shadow-2xl transition-all duration-300">
                  <CardHeader className="!p-0 mb-8">
                    <CardTitle className="text-white text-2xl font-bold flex items-center gap-3">
                      <CreditCard className="w-7 h-7 text-blue-400" />
                      All Bills
                    </CardTitle>
                    <p className="text-white/90 text-lg mt-2">Manage and track all your bills in one place</p>
                  </CardHeader>
                  <CardContent className="!p-0">
                    {bills.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                        <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                          <CreditCard className="w-8 h-8 text-white/50" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-2">No saved bills yet</h3>
                        <p className="text-white/60 text-sm max-w-sm mb-6">
                          {suggestedBills.length > 0
                            ? 'We found recurring charges from your bank above — save one to track it here, or add a bill manually.'
                            : 'Add bills manually or sync transactions so we can detect recurring charges (including charges that repeat on the same calendar day).'}
                        </p>
                        <Button
                          onClick={() => setShowAddForm(true)}
                          className="gradient-core-accent font-semibold px-6 py-3"
                        >
                          <Plus className="w-5 h-5 mr-2" />
                          Add your first bill
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {bills.map((bill) => (
                          <BillCard
                            key={bill.id}
                            bill={bill}
                            onTogglePaid={handleMarkAsPaid}
                            onEdit={handleEditBill}
                            onDelete={deleteBill}
                            onSetReminder={handleSetReminder}
                          />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                  { 
                    title: "Total Bills", 
                    value: totalBills.toString(), 
                    icon: CreditCard,
                    color: "text-blue-400",
                    bgColor: "bg-blue-500/20"
                  },
                  { 
                    title: "Paid Bills", 
                    value: paidBills.toString(), 
                    icon: CheckCircle,
                    color: "text-green-400",
                    bgColor: "bg-green-500/20"
                  },
                  { 
                    title: "Unpaid Bills", 
                    value: unpaidBills.toString(), 
                    icon: AlertCircle,
                    color: "text-red-400",
                    bgColor: "bg-red-500/20"
                  },
                  { 
                    title: "Total Amount", 
                    value: `$${totalAmount.toLocaleString()}`, 
                    icon: DollarSign,
                    color: "text-purple-400",
                    bgColor: "bg-purple-500/20"
                  },
                ].map((stat, index) => {
                  const IconComponent = stat.icon;
                  return (
                    <motion.div
                      key={stat.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    >
                      <Card className="neon-glass p-6 hover:shadow-2xl transition-all duration-300">
                        <CardContent className="!p-0">
                          <div className="flex items-center justify-between mb-6">
                            <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${stat.bgColor}`}>
                              <IconComponent className={`w-7 h-7 ${stat.color}`} />
                            </div>
                          </div>
                          <div>
                            <p className="text-xl font-semibold text-white mb-0.5">{stat.value}</p>
                            <p className="text-xs text-white/35">{stat.title}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>

            </div>
        </div>
      </div>
    </AuthGuard>
  );
}