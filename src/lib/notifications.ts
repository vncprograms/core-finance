export interface NotificationData {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  category: 'budget' | 'bill' | 'goal' | 'security' | 'general';
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionText?: string;
}

export interface PushNotificationConfig {
  vapidPublicKey: string;
  vapidPrivateKey: string;
  vapidSubject: string;
}

export class NotificationService {
  private notifications: NotificationData[] = [];
  private listeners: ((notifications: NotificationData[]) => void)[] = [];
  private pushRegistration: ServiceWorkerRegistration | null = null;
  
  constructor() {
    this.initializePushNotifications();
  }
  
  private async initializePushNotifications() {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window) {
      try {
        this.pushRegistration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered successfully');
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }
  
  async subscribeToPushNotifications(): Promise<boolean> {
    if (!this.pushRegistration) {
      console.error('Service Worker not available');
      return false;
    }
    
    try {
      const subscription = await this.pushRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      });
      
      const response = await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscription)
      });
      
      if (response.ok) {
        console.log('Successfully subscribed to push notifications');
        return true;
      } else {
        console.error('Failed to subscribe to push notifications');
        return false;
      }
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      return false;
    }
  }
  
  async unsubscribeFromPushNotifications(): Promise<boolean> {
    if (!this.pushRegistration) {
      return false;
    }
    
    try {
      const subscription = await this.pushRegistration.pushManager.getSubscription();
      if (subscription) {
        await subscription.unsubscribe();
        
        await fetch('/api/notifications/unsubscribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ endpoint: subscription.endpoint })
        });
        
        console.log('Successfully unsubscribed from push notifications');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      return false;
    }
  }
  
  addNotification(notification: Omit<NotificationData, 'id' | 'timestamp' | 'read'>): string {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification: NotificationData = {
      ...notification,
      id,
      timestamp: new Date(),
      read: false
    };
    
    this.notifications.unshift(newNotification);
    this.notifyListeners();
    
    this.showBrowserNotification(newNotification);
    
    return id;
  }
  
  markAsRead(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      this.notifyListeners();
    }
  }
  
  markAllAsRead(): void {
    this.notifications.forEach(n => n.read = true);
    this.notifyListeners();
  }
  
  getNotifications(): NotificationData[] {
    return [...this.notifications];
  }
  
  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }
  
  subscribe(listener: (notifications: NotificationData[]) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }
  
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener([...this.notifications]));
  }
  
  private async showBrowserNotification(notification: NotificationData): Promise<void> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return;
    }
    
    if (Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        tag: notification.id,
        requireInteraction: notification.type === 'error' || notification.type === 'warning'
      });
      
      browserNotification.onclick = () => {
        window.focus();
        if (notification.actionUrl) {
          window.location.href = notification.actionUrl;
        }
        browserNotification.close();
      };
      
      if (notification.type !== 'error' && notification.type !== 'warning') {
        setTimeout(() => browserNotification.close(), 5000);
      }
    }
  }
  
  async requestPermission(): Promise<NotificationPermission> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    
    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      return permission;
    }
    
    return Notification.permission;
  }
  
  createBudgetAlert(category: string, spent: number, budget: number): string {
    const percentage = Math.round((spent / budget) * 100);
    const remaining = Math.max(0, budget - spent);
    
    let type: 'warning' | 'error' = 'warning';
    if (percentage >= 100) {
      type = 'error';
    }
    
    return this.addNotification({
      title: `Budget Alert - ${category}`,
      message: `You've spent $${spent.toFixed(2)} of $${budget.toFixed(2)} (${percentage}%). $${remaining.toFixed(2)} remaining.`,
      type,
      category: 'budget',
      actionUrl: '/budget',
      actionText: 'View Budget'
    });
  }
  
  createBillReminder(billName: string, dueDate: Date, amount: number): string {
    const daysUntilDue = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    
    return this.addNotification({
      title: `Bill Reminder - ${billName}`,
      message: `$${amount.toFixed(2)} due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}`,
      type: daysUntilDue <= 1 ? 'warning' : 'info',
      category: 'bill',
      actionUrl: '/bills',
      actionText: 'View Bills'
    });
  }
  
  createGoalUpdate(goalName: string, progress: number, target: number): string {
    const percentage = Math.round((progress / target) * 100);
    
    return this.addNotification({
      title: `Goal Update - ${goalName}`,
      message: `You're ${percentage}% towards your goal! $${progress.toFixed(2)} of $${target.toFixed(2)}`,
      type: 'success',
      category: 'goal',
      actionUrl: '/goals',
      actionText: 'View Goals'
    });
  }
  
  createSecurityAlert(message: string): string {
    return this.addNotification({
      title: 'Security Alert',
      message,
      type: 'error',
      category: 'security',
      actionUrl: '/settings',
      actionText: 'View Settings'
    });
  }
  
  createGeneralNotification(title: string, message: string, type: 'info' | 'success' = 'info'): string {
    return this.addNotification({
      title,
      message,
      type,
      category: 'general'
    });
  }
}

export const notificationService = new NotificationService();

export function useNotifications() {
  const [notifications, setNotifications] = React.useState<NotificationData[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(0);
  
  React.useEffect(() => {
    const unsubscribe = notificationService.subscribe((newNotifications) => {
      setNotifications(newNotifications);
      setUnreadCount(notificationService.getUnreadCount());
    });
    
    setNotifications(notificationService.getNotifications());
    setUnreadCount(notificationService.getUnreadCount());
    
    return unsubscribe;
  }, []);
  
  return {
    notifications,
    unreadCount,
    markAsRead: notificationService.markAsRead.bind(notificationService),
    markAllAsRead: notificationService.markAllAsRead.bind(notificationService),
    addNotification: notificationService.addNotification.bind(notificationService),
    requestPermission: notificationService.requestPermission.bind(notificationService),
    subscribeToPush: notificationService.subscribeToPushNotifications.bind(notificationService),
    unsubscribeFromPush: notificationService.unsubscribeFromPushNotifications.bind(notificationService)
  };
}

import React from 'react';
