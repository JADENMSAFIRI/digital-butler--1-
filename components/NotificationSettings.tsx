import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useNotifications, NotificationRule } from '@/hooks/useNotifications';

interface NotificationSettingsProps {
  visible: boolean;
  onClose: () => void;
}

export function NotificationSettings({ visible, onClose }: NotificationSettingsProps) {
  const colors = useColors();
  const {
    rules,
    history,
    permissionGranted,
    updateRule,
    markAsRead,
    clearHistory,
    getUnreadCount,
  } = useNotifications();

  const [activeTab, setActiveTab] = useState<'rules' | 'history'>('rules');

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return '#E05252';
      case 'high': return '#F59E0B';
      case 'medium': return '#D4A843';
      case 'low': return '#10B981';
      default: return colors.mutedForeground;
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical': return 'alert-circle';
      case 'high': return 'alert';
      case 'medium': return 'information';
      case 'low': return 'information-outline';
      default: return 'information-outline';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'security': return 'shield-alert-outline';
      case 'automation': return 'cog-outline';
      case 'presence': return 'account-multiple-outline';
      case 'energy': return 'flash-outline';
      case 'maintenance': return 'wrench-outline';
      default: return 'bell-outline';
    }
  };

  const renderRuleCard = (rule: NotificationRule) => (
    <View style={[styles.ruleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.ruleHeader}>
        <View style={styles.ruleInfo}>
          <View style={styles.ruleTitleRow}>
            <MaterialCommunityIcons 
              name={getTypeIcon(rule.type)} 
              size={20} 
              color={getPriorityColor(rule.priority)} 
            />
            <Text style={[styles.ruleName, { color: colors.foreground }]}>{rule.name}</Text>
          </View>
          <Text style={[styles.ruleDescription, { color: colors.mutedForeground }]}>
            {rule.description}
          </Text>
        </View>
        
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(rule.priority) }]}>
          <Text style={styles.priorityText}>{rule.priority.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.ruleControls}>
        <View style={styles.controlRow}>
          <Text style={[styles.controlLabel, { color: colors.foreground }]}>Enable</Text>
          <Switch
            value={rule.enabled}
            onValueChange={(value) => updateRule(rule.id, { enabled: value })}
            trackColor={{ false: colors.border, true: colors.primary + '40' }}
            thumbColor={rule.enabled ? colors.primary : colors.mutedForeground}
          />
        </View>

        <View style={styles.channelsContainer}>
          <Text style={[styles.controlLabel, { color: colors.foreground }]}>Notification Channels</Text>
          <View style={styles.channelRow}>
            {rule.channels.includes('push') && (
              <View style={[styles.channelBadge, { backgroundColor: colors.primary + '20' }]}>
                <MaterialCommunityIcons name="cellphone-text" size={14} color={colors.primary} />
              </View>
            )}
            {rule.channels.includes('sound') && (
              <View style={[styles.channelBadge, { backgroundColor: colors.secondary + '20' }]}>
                <MaterialCommunityIcons name="volume-high" size={14} color={colors.secondary} />
              </View>
            )}
            {rule.channels.includes('haptic') && (
              <View style={[styles.channelBadge, { backgroundColor: colors.accent + '20' }]}>
                <MaterialCommunityIcons name="vibrate" size={14} color={colors.accent} />
              </View>
            )}
            {rule.channels.includes('phone') && (
              <View style={[styles.channelBadge, { backgroundColor: colors.teal + '20' }]}>
                <MaterialCommunityIcons name="phone" size={14} color={colors.teal} />
              </View>
            )}
          </View>
        </View>

        {rule.schedule && (
          <View style={styles.scheduleContainer}>
            <Text style={[styles.controlLabel, { color: colors.foreground }]}>Schedule</Text>
            <View style={styles.scheduleInfo}>
              <Text style={[styles.scheduleText, { color: colors.mutedForeground }]}>
                {rule.schedule.enabled ? `${rule.schedule.start} - ${rule.schedule.end}` : 'Disabled'}
              </Text>
              <Text style={[styles.scheduleDays, { color: colors.mutedForeground }]}>
                {rule.schedule.enabled && ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                  .filter((_, i) => rule.schedule!.days.includes(i))
                  .join(', ')}
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );

  const renderHistoryItem = (item: any, index: number) => (
    <TouchableOpacity
      key={item.id}
      style={[
        styles.historyItem,
        { 
          backgroundColor: item.read ? colors.card : colors.primary + '10',
          borderColor: colors.border,
        },
      ]}
      onPress={() => !item.read && markAsRead(item.id)}
    >
      <View style={styles.historyHeader}>
        <View style={styles.historyInfo}>
          <View style={styles.historyTitleRow}>
            <MaterialCommunityIcons 
              name={getPriorityIcon(item.priority)} 
              size={16} 
              color={getPriorityColor(item.priority)} 
            />
            <Text style={[styles.historyTitle, { color: colors.foreground }]}>{item.title}</Text>
          </View>
          <Text style={[styles.historyTime, { color: colors.mutedForeground }]}>
            {new Date(item.timestamp).toLocaleTimeString()}
          </Text>
        </View>
        {!item.read && (
          <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
        )}
      </View>
      <Text style={[styles.historyMessage, { color: colors.mutedForeground }]}>
        {item.message}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>Notification Settings</Text>
          <View style={styles.headerActions}>
            {activeTab === 'history' && history.length > 0 && (
              <TouchableOpacity onPress={clearHistory} style={styles.clearButton}>
                <MaterialCommunityIcons name="delete-sweep" size={20} color={colors.primary} />
              </TouchableOpacity>
            )}
            {getUnreadCount() > 0 && (
              <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.unreadCount}>{getUnreadCount()}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={[styles.tabContainer, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={[
              styles.tab,
              {
                backgroundColor: activeTab === 'rules' ? colors.primary : 'transparent',
                borderColor: colors.border,
              },
            ]}
            onPress={() => setActiveTab('rules')}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === 'rules' ? 'white' : colors.foreground,
                },
              ]}
            >
              Rules ({rules.filter(r => r.enabled).length})
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.tab,
              {
                backgroundColor: activeTab === 'history' ? colors.primary : 'transparent',
                borderColor: colors.border,
              },
            ]}
            onPress={() => setActiveTab('history')}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === 'history' ? 'white' : colors.foreground,
                },
              ]}
            >
              History ({getUnreadCount()})
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {activeTab === 'rules' ? (
            <View style={styles.rulesContainer}>
              {rules.map(renderRuleCard)}
            </View>
          ) : (
            <View style={styles.historyContainer}>
              {history.length === 0 ? (
                <View style={styles.emptyState}>
                  <MaterialCommunityIcons name="bell-off-outline" size={48} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                    No notifications yet
                  </Text>
                  <Text style={[styles.emptySubtext, { color: colors.mutedForeground }]}>
                    Notifications will appear here when events occur
                  </Text>
                </View>
              ) : (
                history.map(renderHistoryItem)
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clearButton: {
    padding: 4,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadCount: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: 'white',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  rulesContainer: {
    paddingTop: 20,
    gap: 16,
  },
  ruleCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  ruleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  ruleInfo: {
    flex: 1,
  },
  ruleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  ruleName: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  ruleDescription: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignItems: 'center',
  },
  priorityText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: 'white',
  },
  ruleControls: {
    gap: 16,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  controlLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 8,
  },
  channelsContainer: {
    gap: 8,
  },
  channelRow: {
    flexDirection: 'row',
    gap: 6,
  },
  channelBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleContainer: {
    gap: 8,
  },
  scheduleInfo: {
    gap: 4,
  },
  scheduleText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  scheduleDays: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  historyContainer: {
    paddingTop: 20,
    gap: 8,
  },
  historyItem: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  historyInfo: {
    flex: 1,
  },
  historyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  historyTitle: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  historyTime: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  historyMessage: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 8,
    textAlign: 'center',
  },
});
