import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
  Linking,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

interface HelpDeskProps {
  visible: boolean;
  onClose: () => void;
}

export function HelpDesk({ visible, onClose }: HelpDeskProps) {
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<'contact' | 'faq' | 'tickets'>('contact');
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const faqItems = [
    {
      question: 'How do I add a new device?',
      answer: 'Tap the plus button in any room, select the device type, enter a name, and confirm. The device will appear in your room immediately.',
      category: 'Devices'
    },
    {
      question: 'How do I add a new room?',
      answer: 'Tap the "Add Room" button in the simulation screen, select room type, enter room name, and confirm. The room will be added to your house layout.',
      category: 'Rooms'
    },
    {
      question: 'How do voice commands work?',
      answer: 'Tap the microphone button, type your command (e.g., "Turn on living room lights"), and execute. You can also tap example commands for quick access.',
      category: 'Voice'
    },
    {
      question: 'What are home modes?',
      answer: 'Home modes control multiple devices at once. Use "Set home mode", "Set away mode", or "Set sleep mode" to change your home\'s behavior.',
      category: 'Modes'
    },
    {
      question: 'How do I check device status?',
      answer: 'Say "What\'s the status?" or "What\'s on?" to see all active devices. You can also see device status in the device list.',
      category: 'Status'
    },
    {
      question: 'Can I customize device names?',
      answer: 'Yes! When adding a device, you can enter any custom name. You can also edit existing device names in the device management section.',
      category: 'Customization'
    },
  ];

  const supportContacts = [
    {
      type: 'email',
      label: 'Email Support',
      value: 'msafirijayden@gmail.com',
      icon: 'email',
      description: 'Send us an email for non-urgent issues'
    },
    {
      type: 'phone',
      label: 'Phone Support',
      value: '+254-711-385-236',
      icon: 'phone',
      description: 'Call us for urgent issues (24/7)'
    },
    {
      type: 'chat',
      label: 'Live Chat',
      value: 'chat',
      icon: 'message-text',
      description: 'Chat with our support team (Mon-Fri 9am-6pm)'
    },
    {
      type: 'emergency',
      label: 'Emergency Hotline',
      value: '+254-711-385-236',
      icon: 'alert',
      description: 'For critical system failures only'
    },
  ];

  const supportTickets = [
    {
      id: 'TK-2024-001',
      subject: 'Living room lights not responding',
      status: 'open',
      priority: 'medium',
      date: '2024-04-20',
      category: 'Device Issue'
    },
    {
      id: 'TK-2024-002', 
      subject: 'Voice commands not working',
      status: 'resolved',
      priority: 'high',
      date: '2024-04-19',
      category: 'Voice Control'
    },
    {
      id: 'TK-2024-003',
      subject: 'Cannot add new room',
      status: 'in-progress',
      priority: 'low',
      date: '2024-04-18',
      category: 'Room Management'
    },
  ];

  const handleSendMessage = () => {
    if (!subject.trim() || !message.trim()) {
      Alert.alert('Required', 'Please fill in both subject and message');
      return;
    }

    Alert.alert(
      'Support Request Sent',
      `Your ${priority} priority support request has been sent. Reference: TK-${Date.now()}`,
      [{ text: 'OK', onPress: () => {
        setSubject('');
        setMessage('');
        setPriority('medium');
      }}]
    );
  };

  const handleContactPress = (contact: any) => {
    if (contact.type === 'email') {
      Linking.openURL(`mailto:${contact.value}?subject=Digital Butler Support`);
    } else if (contact.type === 'phone' || contact.type === 'emergency') {
      Linking.openURL(`tel:${contact.value}`);
    } else if (contact.type === 'chat') {
      Alert.alert('Live Chat', 'Live chat is available Mon-Fri 9am-6pm. Please try again during business hours.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return '#EF4444';
      case 'in-progress': return '#F59E0B';
      case 'resolved': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Help Desk
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialCommunityIcons name="close" size={24} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={[styles.tabContainer, { borderBottomColor: colors.border }]}>
          {[
            { id: 'contact', label: 'Contact', icon: 'email' },
            { id: 'faq', label: 'FAQ', icon: 'help-circle' },
            { id: 'tickets', label: 'Tickets', icon: 'ticket' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tab,
                {
                  backgroundColor: activeTab === tab.id ? colors.primary + '20' : 'transparent',
                  borderBottomColor: activeTab === tab.id ? colors.primary : 'transparent',
                },
              ]}
              onPress={() => setActiveTab(tab.id as any)}
            >
              <MaterialCommunityIcons
                name={tab.icon as any}
                size={16}
                color={activeTab === tab.id ? colors.primary : colors.mutedForeground}
              />
              <Text style={[
                styles.tabText,
                { color: activeTab === tab.id ? colors.primary : colors.mutedForeground }
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {activeTab === 'contact' && (
            <View>
              {/* Contact Options */}
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Contact Support
              </Text>
              {supportContacts.map((contact, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.contactCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => handleContactPress(contact)}
                >
                  <View style={[styles.contactIcon, { backgroundColor: colors.primary + '20' }]}>
                    <MaterialCommunityIcons name={contact.icon as any} size={20} color={colors.primary} />
                  </View>
                  <View style={styles.contactInfo}>
                    <Text style={[styles.contactLabel, { color: colors.foreground }]}>
                      {contact.label}
                    </Text>
                    <Text style={[styles.contactValue, { color: colors.primary }]}>
                      {contact.value}
                    </Text>
                    <Text style={[styles.contactDescription, { color: colors.mutedForeground }]}>
                      {contact.description}
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={20}
                    color={colors.mutedForeground}
                  />
                </TouchableOpacity>
              ))}

              {/* Quick Message Form */}
              <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 20 }]}>
                Send Quick Message
              </Text>
              <View style={[styles.formContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.foreground }]}>Subject</Text>
                  <TextInput
                    style={[styles.textInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
                    placeholder="Brief description of your issue"
                    placeholderTextColor={colors.mutedForeground}
                    value={subject}
                    onChangeText={setSubject}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.foreground }]}>Priority</Text>
                  <View style={styles.priorityContainer}>
                    {['low', 'medium', 'high'].map((p) => (
                      <TouchableOpacity
                        key={p}
                        style={[
                          styles.priorityButton,
                          {
                            backgroundColor: priority === p ? colors.primary : colors.input,
                            borderColor: colors.border,
                          },
                        ]}
                        onPress={() => setPriority(p as any)}
                      >
                        <Text style={[
                          styles.priorityText,
                          { color: priority === p ? '#FFFFFF' : colors.mutedForeground }
                        ]}>
                          {p.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.foreground }]}>Message</Text>
                  <TextInput
                    style={[styles.messageInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
                    placeholder="Describe your issue in detail..."
                    placeholderTextColor={colors.mutedForeground}
                    value={message}
                    onChangeText={setMessage}
                    multiline
                    numberOfLines={4}
                  />
                </View>

                <TouchableOpacity
                  style={[styles.sendButton, { backgroundColor: colors.primary }]}
                  onPress={handleSendMessage}
                >
                  <MaterialCommunityIcons name="send" size={20} color="#FFFFFF" />
                  <Text style={[styles.sendButtonText, { color: '#FFFFFF' }]}>
                    Send Message
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {activeTab === 'faq' && (
            <View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Frequently Asked Questions
              </Text>
              {faqItems.map((item, index) => (
                <View key={index} style={[styles.faqItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.faqHeader}>
                    <View style={[styles.faqCategory, { backgroundColor: colors.primary + '20' }]}>
                      <Text style={[styles.faqCategoryText, { color: colors.primary }]}>
                        {item.category}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.faqQuestion, { color: colors.foreground }]}>
                    {item.question}
                  </Text>
                  <Text style={[styles.faqAnswer, { color: colors.mutedForeground }]}>
                    {item.answer}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'tickets' && (
            <View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Your Support Tickets
              </Text>
              {supportTickets.map((ticket, index) => (
                <View key={index} style={[styles.ticketItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.ticketHeader}>
                    <Text style={[styles.ticketId, { color: colors.primary }]}>
                      {ticket.id}
                    </Text>
                    <View style={[styles.ticketStatus, { backgroundColor: getStatusColor(ticket.status) + '20' }]}>
                      <Text style={[styles.ticketStatusText, { color: getStatusColor(ticket.status) }]}>
                        {ticket.status.replace('-', ' ').toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.ticketSubject, { color: colors.foreground }]}>
                    {ticket.subject}
                  </Text>
                  <View style={styles.ticketMeta}>
                    <View style={[styles.ticketPriority, { backgroundColor: getPriorityColor(ticket.priority) + '20' }]}>
                      <Text style={[styles.ticketPriorityText, { color: getPriorityColor(ticket.priority) }]}>
                        {ticket.priority.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={[styles.ticketDate, { color: colors.mutedForeground }]}>
                      {ticket.date}
                    </Text>
                  </View>
                  <Text style={[styles.ticketCategory, { color: colors.mutedForeground }]}>
                    Category: {ticket.category}
                  </Text>
                </View>
              ))}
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
  title: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 16,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 2,
  },
  contactDescription: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  formContainer: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 8,
  },
  textInput: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  messageInput: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
  },
  priorityText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  sendButtonText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  faqItem: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  faqHeader: {
    marginBottom: 12,
  },
  faqCategory: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  faqCategoryText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  faqQuestion: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  ticketItem: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ticketId: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  ticketStatus: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ticketStatusText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  ticketSubject: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 8,
  },
  ticketMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  ticketPriority: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ticketPriorityText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  ticketDate: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  ticketCategory: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
});
