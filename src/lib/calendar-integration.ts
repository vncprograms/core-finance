

export interface CalendarProvider {
  name: 'google' | 'outlook' | 'apple';
  displayName: string;
  oauthUrl: string;
  scopes: string[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  isRecurring: boolean;
  recurrenceRule?: string;
  calendarId: string;
}

export interface DetectedBillFromCalendar {
  name: string;
  amount: number;
  dueDate: string;
  frequency: 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly' | 'yearly' | 'one-time';
  merchant?: string;
  category: string;
  confidence: number;
  sourceEventId: string;
  sourceCalendar: string;
}

const BILL_KEYWORDS = [
  'bill', 'payment', 'due', 'subscription', 'recurring',
  'rent', 'mortgage', 'utilities', 'insurance', 'loan',
  'credit card', 'electric', 'water', 'gas', 'internet',
  'phone', 'cable', 'netflix', 'spotify', 'gym', 'membership'
];

const AMOUNT_PATTERNS = [
  /\$(\d+\.?\d*)/g,           // $100 or $100.50
  /(\d+\.?\d*)\s*dollars?/gi,  // 100 dollars
  /amount[:\s]+(\d+\.?\d*)/gi, // amount: 100
  /total[:\s]+(\d+\.?\d*)/gi   // total: 100
];

export class CalendarIntegrationService {
  
  static detectBillsFromEvents(events: CalendarEvent[]): DetectedBillFromCalendar[] {
    const detectedBills: DetectedBillFromCalendar[] = [];

    events.forEach(event => {
      const eventText = `${event.title} ${event.description || ''}`.toLowerCase();
      const hasBillKeyword = BILL_KEYWORDS.some(keyword => 
        eventText.includes(keyword.toLowerCase())
      );

      if (!hasBillKeyword) return;

      const amount = this.extractAmount(event);
      if (!amount || amount <= 0) return;

      const frequency = this.determineFrequency(event);

      const merchant = this.extractMerchantName(event);

      const category = this.categorizeBill(event);

      const confidence = this.calculateConfidence(event, amount, frequency);

      if (confidence >= 60) {
        detectedBills.push({
          name: this.cleanBillName(event.title),
          amount,
          dueDate: event.startDate.toISOString().split('T')[0],
          frequency,
          merchant,
          category,
          confidence,
          sourceEventId: event.id,
          sourceCalendar: event.calendarId
        });
      }
    });

    return detectedBills.sort((a, b) => b.confidence - a.confidence);
  }

  
  private static extractAmount(event: CalendarEvent): number | null {
    const text = `${event.title} ${event.description || ''}`;
    
    for (const pattern of AMOUNT_PATTERNS) {
      const matches = text.match(pattern);
      if (matches && matches.length > 0) {
        const amounts = matches.map(match => {
          const numStr = match.replace(/[^0-9.]/g, '');
          return parseFloat(numStr);
        }).filter(n => !isNaN(n) && n > 0);
        
        if (amounts.length > 0) {
          return Math.max(...amounts); // Return largest amount found
        }
      }
    }
    
    return null;
  }

  
  private static determineFrequency(event: CalendarEvent): DetectedBillFromCalendar['frequency'] {
    if (!event.isRecurring && !event.recurrenceRule) {
      return 'one-time';
    }

    const rule = (event.recurrenceRule || '').toLowerCase();
    const eventText = `${event.title} ${event.description || ''}`.toLowerCase();

    if (rule.includes('daily')) return 'weekly'; // Daily bills are rare, treat as weekly
    if (rule.includes('weekly') || rule.includes('freq=weekly')) return 'weekly';
    if (rule.includes('biweekly') || rule.includes('freq=biweekly')) return 'bi-weekly';
    if (rule.includes('monthly') || rule.includes('freq=monthly')) return 'monthly';
    if (rule.includes('quarterly') || rule.includes('freq=quarterly')) return 'quarterly';
    if (rule.includes('yearly') || rule.includes('freq=yearly') || rule.includes('freq=yearly')) return 'yearly';

    if (eventText.includes('monthly') || eventText.includes('per month')) return 'monthly';
    if (eventText.includes('weekly') || eventText.includes('per week')) return 'weekly';
    if (eventText.includes('quarterly') || eventText.includes('per quarter')) return 'quarterly';
    if (eventText.includes('yearly') || eventText.includes('annual')) return 'yearly';

    return event.isRecurring ? 'monthly' : 'one-time';
  }

  
  private static extractMerchantName(event: CalendarEvent): string | undefined {
    const title = event.title;
    
    const patterns = [
      /^([^-]+)/,           // Everything before first dash
      /^([^:]+)/,           // Everything before first colon
      /payment\s+to\s+(.+)/i, // "Payment to [merchant]"
      /bill\s+from\s+(.+)/i   // "Bill from [merchant]"
    ];

    for (const pattern of patterns) {
      const match = title.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    return event.location || undefined;
  }

  
  private static categorizeBill(event: CalendarEvent): string {
    const text = `${event.title} ${event.description || ''}`.toLowerCase();

    if (text.includes('rent') || text.includes('mortgage')) return 'Housing';
    if (text.includes('electric') || text.includes('power') || text.includes('utilities')) return 'Bills & Utilities';
    if (text.includes('water') || text.includes('sewer')) return 'Bills & Utilities';
    if (text.includes('gas') && !text.includes('gas station')) return 'Bills & Utilities';
    if (text.includes('internet') || text.includes('cable') || text.includes('phone')) return 'Bills & Utilities';
    if (text.includes('insurance')) return 'Healthcare';
    if (text.includes('loan') || text.includes('credit card') || text.includes('debt')) return 'Debt Payment';
    if (text.includes('netflix') || text.includes('spotify') || text.includes('subscription')) return 'Entertainment';
    if (text.includes('gym') || text.includes('fitness') || text.includes('membership')) return 'Personal Care';
    
    return 'Other';
  }

  
  private static calculateConfidence(
    event: CalendarEvent,
    amount: number,
    frequency: DetectedBillFromCalendar['frequency']
  ): number {
    let confidence = 50; // Base confidence

    if (amount >= 1 && amount <= 10000) confidence += 10;
    if (amount < 1 || amount > 10000) confidence -= 20;

    if (event.isRecurring) confidence += 15;

    if (this.extractMerchantName(event)) confidence += 10;

    if (event.description && event.description.length > 20) confidence += 5;

    if (amount > 5000) confidence -= 10;

    return Math.min(100, Math.max(0, confidence));
  }

  
  private static cleanBillName(title: string): string {
    return title
      .replace(/^(bill|payment|due|recurring)\s*:?\s*/i, '')
      .replace(/\s*-\s*(bill|payment|due)$/i, '')
      .trim();
  }

  
  static generateUpcomingPayments(
    bills: DetectedBillFromCalendar[],
    daysAhead: number = 90
  ): Array<{
    bill: DetectedBillFromCalendar;
    dueDate: string;
    daysUntilDue: number;
  }> {
    const upcoming: Array<{
      bill: DetectedBillFromCalendar;
      dueDate: string;
      daysUntilDue: number;
    }> = [];

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + daysAhead);

    bills.forEach(bill => {
      if (bill.frequency === 'one-time') {
        const dueDate = new Date(bill.dueDate);
        if (dueDate <= endDate) {
          const daysUntilDue = Math.ceil((dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
          upcoming.push({ bill, dueDate: bill.dueDate, daysUntilDue });
        }
      } else {
        let currentDate = new Date(bill.dueDate);
        while (currentDate <= endDate) {
          const daysUntilDue = Math.ceil((currentDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
          if (daysUntilDue >= 0) {
            upcoming.push({
              bill,
              dueDate: currentDate.toISOString().split('T')[0],
              daysUntilDue
            });
          }

          currentDate = this.calculateNextDueDate(currentDate, bill.frequency);
        }
      }
    });

    return upcoming.sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  }

  
  private static calculateNextDueDate(
    currentDate: Date,
    frequency: DetectedBillFromCalendar['frequency']
  ): Date {
    const nextDate = new Date(currentDate);

    switch (frequency) {
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case 'bi-weekly':
        nextDate.setDate(nextDate.getDate() + 14);
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case 'quarterly':
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
      case 'yearly':
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
      case 'one-time':
        break;
    }

    return nextDate;
  }
}























