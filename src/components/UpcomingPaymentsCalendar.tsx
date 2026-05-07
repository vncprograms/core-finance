"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  CreditCard
} from 'lucide-react';
import { UpcomingPayment } from '@/lib/recurring-transactions';

interface UpcomingPaymentsCalendarProps {
  upcomingPayments: UpcomingPayment[];
  onPaymentClick?: (payment: UpcomingPayment) => void;
  onDayClick?: (date: Date, payments: UpcomingPayment[]) => void;
}

export function UpcomingPaymentsCalendar({ 
  upcomingPayments, 
  onPaymentClick,
  onDayClick 
}: UpcomingPaymentsCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week'>('month');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };


  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getPaymentsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return upcomingPayments.filter(payment => payment.dueDate === dateString);
  };

  const getPaymentsForWeek = (startDate: Date) => {
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    
    return upcomingPayments.filter(payment => {
      const paymentDate = new Date(payment.dueDate);
      return paymentDate >= startDate && paymentDate <= endDate;
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      const days = view === 'week' ? 7 : 1;
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - days);
      } else {
        newDate.setDate(newDate.getDate() + days);
      }
      return newDate;
    });
  };

  const getStatusColor = (payment: UpcomingPayment) => {
    if (payment.isOverdue) return 'bg-red-500/20 text-red-400 border-red-500/30';
    if (payment.daysUntilDue <= 3) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    if (payment.daysUntilDue <= 7) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    return 'bg-green-500/20 text-green-400 border-green-500/30';
  };

  const getStatusIcon = (payment: UpcomingPayment) => {
    if (payment.isOverdue) return <AlertTriangle className="w-3 h-3" />;
    if (payment.daysUntilDue <= 3) return <Clock className="w-3 h-3" />;
    return <CheckCircle className="w-3 h-3" />;
  };

  const renderMonthView = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-32"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const payments = getPaymentsForDate(date);
      const isToday = date.toDateString() === new Date().toDateString();

      days.push(
        <div
          key={day}
          className={`h-32 p-2 border border-gray-700/30 cursor-pointer ${
            isToday ? 'bg-orange-500/10 border-orange-500/50' : 'hover:bg-gray-700/20'
          }`}
          onClick={() => onDayClick?.(date, payments)}
        >
          <div className="flex justify-between items-center mb-2">
            <span className={`text-sm font-medium ${isToday ? 'text-orange-400' : 'text-white'}`}>
              {day}
            </span>
            {payments.length > 0 && (
              <Badge className="bg-blue-500/20 text-blue-400 text-xs px-1 py-0">
                {payments.length}
              </Badge>
            )}
          </div>
          <div className="space-y-1">
            {payments.slice(0, 4).map((payment) => (
              <div
                key={payment.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onPaymentClick?.(payment);
                }}
                className={`text-xs p-1.5 rounded cursor-pointer hover:opacity-80 transition-opacity ${getStatusColor(payment)} flex-shrink-0`}
              >
                <div className="flex items-center gap-1 mb-1">
                  {getStatusIcon(payment)}
                  <span className="truncate text-xs font-medium">{payment.name.length > 10 ? payment.name.substring(0, 10) + '...' : payment.name}</span>
                </div>
                <div className="text-xs font-semibold">
                  {formatCurrency(payment.amount)}
                </div>
              </div>
            ))}
            {payments.length > 4 && (
              <div className="text-xs text-gray-400 text-center py-1">
                +{payments.length - 4} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const renderWeekView = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    const payments = getPaymentsForWeek(startOfWeek);

    return (
      <div className="space-y-4">
        {payments.map((payment) => (
          <motion.div
            key={payment.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => onPaymentClick?.(payment)}
            className="p-4 bg-gray-800/50 rounded-lg border border-gray-700/30 hover:border-gray-600/50 cursor-pointer transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h4 className="text-white font-semibold">{payment.name}</h4>
                  <p className="text-sm text-white/70">{payment.category}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-white">
                  {formatCurrency(payment.amount)}
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(payment)}>
                    {getStatusIcon(payment)}
                    <span className="ml-1">
                      {payment.isOverdue 
                        ? `${Math.abs(payment.daysUntilDue)} days overdue`
                        : payment.daysUntilDue === 0 
                          ? 'Due today'
                          : `${payment.daysUntilDue} days`
                      }
                    </span>
                  </Badge>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {payments.length === 0 && (
          <div className="text-center py-8 text-white/70">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-500" />
            <p>No payments due this week</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="neon-glass">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-xl font-bold flex items-center gap-3">
            <Calendar className="w-6 h-6 text-orange-400" />
            Upcoming Payments
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setView('month')}
              className={`text-xs px-3 py-1 ${view === 'month' ? '' : 'bg-secondary'}`}
            >
              Month
            </Button>
            <Button
              onClick={() => setView('week')}
              className={`text-xs px-3 py-1 ${view === 'week' ? '' : 'bg-secondary'}`}
            >
              Week
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {view === 'month' ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">
                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex gap-2">
                <Button
                  onClick={() => navigateMonth('prev')}
                  variant="secondary"
                  className="p-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => setCurrentDate(new Date())}
                  variant="secondary"
                  className="px-3"
                >
                  Today
                </Button>
                <Button
                  onClick={() => navigateMonth('next')}
                  variant="secondary"
                  className="p-2"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-sm font-semibold text-white/70 p-2">
                  {day}
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 gap-1 auto-rows-min">
              {renderMonthView()}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">
                Week of {currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </h3>
              <div className="flex gap-2">
                <Button
                  onClick={() => navigateWeek('prev')}
                  variant="secondary"
                  className="p-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => setCurrentDate(new Date())}
                  variant="secondary"
                  className="px-3"
                >
                  This Week
                </Button>
                <Button
                  onClick={() => navigateWeek('next')}
                  variant="secondary"
                  className="p-2"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            {renderWeekView()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
