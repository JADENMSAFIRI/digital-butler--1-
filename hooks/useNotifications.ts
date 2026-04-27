import { useState, useCallback, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { useHome } from '@/context/HomeContext';

export interface NotificationRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  type: 'security' | 'automation' | 'presence' | 'energy' | 'maintenance';
  priority: 'low' | 'medium' | 'high' | 'critical';
  channels: string[];
  schedule?: {
    enabled: boolean;
    start: string;
    end: string;
    days: number[]; // 0-6 (Sunday-Saturday)
  };
  conditions?: {
    whenAway?: boolean;
    whenSleeping?: boolean;
    whenHome?: boolean;
    minBatteryLevel?: number;
  };
}

export interface NotificationHistory {
  id: string;
  title: string;
  message: string;
  type: string;
  timestamp: Date;
  read: boolean;
  priority: string;
}

const DEFAULT_RULES: NotificationRule[] = [
  {
    id: 'security-breaches',
    name: 'Security Breaches',
    description: 'Immediate alerts for security violations',
    enabled: true,
    type: 'security',
    priority: 'critical',
    channels: ['push', 'sound', 'haptic'],
    conditions: {
      whenAway: true,
      whenSleeping: true,
    },
  },
  {
    id: 'door-forced',
    name: 'Forced Entry Detection',
    description: 'Alert when doors are opened without authorization',
    enabled: true,
    type: 'security',
    priority: 'critical',
    channels: ['push', 'sound', 'haptic', 'phone'],
  },
  {
    id: 'motion-detection',
    name: 'Motion Detection',
    description: 'Notify when motion is detected in restricted areas',
    enabled: true,
    type: 'security',
    priority: 'high',
    channels: ['push'],
    schedule: {
      enabled: true,
      start: '22:00',
      end: '06:00',
      days: [0, 1, 2, 3, 4, 5, 6], // Every day
    },
  },
  {
    id: 'automation-failures',
    name: 'Automation Failures',
    description: 'Alert when automations fail to execute',
    enabled: true,
    type: 'automation',
    priority: 'medium',
    channels: ['push'],
  },
  {
    id: 'energy-usage',
    name: 'High Energy Usage',
    description: 'Alert when energy consumption exceeds thresholds',
    enabled: true,
    type: 'energy',
    priority: 'medium',
    channels: ['push'],
    conditions: {
      whenAway: false,
    whenSleeping: false,
    },
  },
  {
    id: 'device-offline',
    name: 'Device Offline',
    description: 'Notify when devices go offline unexpectedly',
    enabled: true,
    type: 'maintenance',
    priority: 'low',
    channels: ['push'],
  },
  {
    id: 'family-arrival',
    name: 'Family Arrival',
    description: 'Notify when family members arrive home',
    enabled: true,
    type: 'presence',
    priority: 'low',
    channels: ['push'],
    conditions: {
      whenAway: true,
    },
  },
  {
    id: 'family-departure',
    name: 'Family Departure',
    description: 'Notify when family members leave home',
    enabled: false,
    type: 'presence',
    priority: 'low',
    channels: ['push'],
    conditions: {
      whenHome: true,
    },
  },
];

export function useNotifications() {
  const { currentMode, activeUser } = useHome();
  const [rules, setRules] = useState<NotificationRule[]>(DEFAULT_RULES);
  const [history, setHistory] = useState<NotificationHistory[]>([]);
  const [permissionGranted, setPermissionGranted] = useState(false);

  // Initialize notifications
  useEffect(() => {
    // Request browser notification permission
    if (typeof Notification !== 'undefined' && 'Notification' in window) {
      Notification.requestPermission().then(permission => {
        setPermissionGranted(permission === 'granted');
      });
    }
  }, []);

  const sendNotification = useCallback((
    title: string,
    body: string,
    type: string,
    priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  ) => {
    if (!permissionGranted) return;

    const rule = rules.find(r => r.type === type);
    if (!rule?.enabled) return;

    // Check schedule and conditions
    if (!shouldSendNotification(rule)) return;

    // Create browser notification
    const notification = new Notification(title, {
      body,
      icon: '/favicon.ico',
      tag: type,
      data: { type, timestamp: new Date().toISOString() },
    });

    // Add vibration for critical alerts
    if (rule.channels.includes('haptic')) {
      const hapticType = priority === 'critical' 
        ? Haptics.NotificationFeedbackType.Error
        : priority === 'high'
        ? Haptics.NotificationFeedbackType.Warning
        : Haptics.NotificationFeedbackType.Success;
      
      Haptics.notificationAsync(hapticType);
    }

    // Show notification
    if (notification) {
      notification.onclick = () => {
        // Handle notification click
        console.log('Notification clicked:', { title, body, type });
      };
    }

    // Add to history
    const historyItem: NotificationHistory = {
      id: Date.now().toString(),
      title,
      message: body,
      type,
      timestamp: new Date(),
      read: false,
      priority,
    };

    setHistory(prev => [historyItem, ...prev.slice(0, 49)]); // Keep last 50
  }, [permissionGranted, rules]);

  const shouldSendNotification = (rule: NotificationRule): boolean => {
    // Check if notifications are paused (sleep mode, privacy mode)
    if (currentMode === 'sleep' && !rule.conditions?.whenSleeping) {
      return false;
    }
    if (currentMode === 'away' && !rule.conditions?.whenAway) {
      return false;
    }
    if (currentMode === 'home' && !rule.conditions?.whenHome) {
      return false;
    }

    // Check schedule
    if (rule.schedule?.enabled) {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const currentDay = now.getDay();
      
      if (!rule.schedule.days.includes(currentDay)) {
        return false;
      }
      
      if (currentTime < rule.schedule.start || currentTime > rule.schedule.end) {
        return false;
      }
    }

    return true;
  };

  const updateRule = useCallback((ruleId: string, updates: Partial<NotificationRule>) => {
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, ...updates } : rule
    ));
  }, []);

  const markAsRead = useCallback((notificationId: string) => {
    setHistory(prev => prev.map(item => 
      item.id === notificationId ? { ...item, read: true } : item
    ));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const getUnreadCount = useCallback(() => {
    return history.filter(item => !item.read).length;
  }, [history]);

  // Simulated notification triggers (in real app, these would come from actual events)
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate random notifications for demo
      const random = Math.random();
      if (random > 0.95) { // 5% chance every 10 seconds
        const events = [
          { title: 'Motion Detected', body: 'Motion detected at front door', type: 'security', priority: 'high' as const },
          { title: 'Device Alert', body: 'Living room TV is offline', type: 'maintenance', priority: 'low' as const },
          { title: 'Energy Alert', body: 'Energy usage 20% above average', type: 'energy', priority: 'medium' as const },
          { title: 'Automation Complete', body: 'Good night routine executed successfully', type: 'automation', priority: 'low' as const },
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        sendNotification(event.title, event.body, event.type, event.priority);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [sendNotification]);

  return {
    rules,
    history,
    permissionGranted,
    sendNotification,
    updateRule,
    markAsRead,
    clearHistory,
    getUnreadCount,
  };
}
