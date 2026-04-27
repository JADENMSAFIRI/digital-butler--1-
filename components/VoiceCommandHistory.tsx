import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useVoiceControl } from '@/hooks/useVoiceControl';

interface VoiceCommandHistoryProps {
  maxItems?: number;
}

export function VoiceCommandHistory({ maxItems = 5 }: VoiceCommandHistoryProps) {
  const colors = useColors();
  const { lastCommand, speak } = useVoiceControl();

  // In a real implementation, you'd store command history in state
  const mockHistory = lastCommand ? [lastCommand] : [];

  if (mockHistory.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="microphone-outline" size={24} color={colors.mutedForeground} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            No voice commands yet
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.mutedForeground }]}>
            Tap the microphone to start
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="history" size={16} color={colors.primary} />
        <Text style={[styles.title, { color: colors.foreground }]}>Voice Commands</Text>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.scrollContainer}
      >
        {mockHistory.slice(0, maxItems).map((command, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.commandChip, { backgroundColor: colors.secondary }]}
            onPress={() => speak(`You said: ${command}`)}
          >
            <MaterialCommunityIcons 
              name="microphone" 
              size={12} 
              color={colors.mutedForeground} 
            />
            <Text style={[styles.commandText, { color: colors.foreground }]}>
              {command}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  scrollContainer: {
    flexDirection: 'row',
  },
  commandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  commandText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
});
