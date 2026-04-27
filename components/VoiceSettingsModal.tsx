import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Switch,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useVoiceControl } from '@/hooks/useVoiceControl';

interface VoiceSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

interface VoiceSetting {
  id: string;
  label: string;
  description: string;
  type: 'toggle' | 'slider';
  value: boolean | number;
  min?: number;
  max?: number;
  step?: number;
}

export function VoiceSettingsModal({ visible, onClose }: VoiceSettingsModalProps) {
  const colors = useColors();
  const {
    updateVoiceSetting,
    previewVoice,
    isSpeaking,
  } = useVoiceControl();
  
  const [settings, setSettings] = useState<VoiceSetting[]>([
    {
      id: 'voiceFeedback',
      label: 'Voice Feedback',
      description: 'Play voice responses after commands',
      type: 'toggle',
      value: true,
    },
    {
      id: 'hapticFeedback',
      label: 'Haptic Feedback',
      description: 'Vibrate when voice commands are recognized',
      type: 'toggle',
      value: true,
    },
    {
      id: 'autoListen',
      label: 'Auto-Listen',
      description: 'Automatically start listening after voice response',
      type: 'toggle',
      value: false,
    },
    {
      id: 'speechRate',
      label: 'Speech Rate',
      description: 'Speed of voice responses',
      type: 'slider',
      value: 0.9,
      min: 0.5,
      max: 1.5,
      step: 0.1,
    },
    {
      id: 'speechVolume',
      label: 'Speech Volume',
      description: 'Volume level for voice responses',
      type: 'slider',
      value: 1.0,
      min: 0.1,
      max: 1.0,
      step: 0.1,
    },
  ]);

  const updateSetting = (id: string, value: boolean | number) => {
    setSettings(prev =>
      prev.map(setting =>
        setting.id === id ? { ...setting, value } : setting
      )
    );
  };

  const renderSetting = (setting: VoiceSetting) => {
    switch (setting.type) {
      case 'toggle':
        return (
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                {setting.label}
              </Text>
              <Text style={[styles.settingDescription, { color: colors.mutedForeground }]}>
                {setting.description}
              </Text>
            </View>
            <Switch
              value={setting.value as boolean}
              onValueChange={(value) => updateSetting(setting.id, value)}
              trackColor={{ false: colors.border, true: colors.primary + '40' }}
              thumbColor={setting.value ? colors.primary : colors.mutedForeground}
            />
          </View>
        );
      case 'slider':
        return (
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                {setting.label}
              </Text>
              <Text style={[styles.settingDescription, { color: colors.mutedForeground }]}>
                {setting.description}
              </Text>
              <Text style={[styles.settingValue, { color: colors.primary }]}>
                {setting.value}
              </Text>
            </View>
            <View style={styles.sliderContainer}>
              <Slider
                value={setting.value as number}
                onValueChange={(value: number) => updateSetting(setting.id, value)}
                minimumValue={setting.min || 0}
                maximumValue={setting.max || 1}
                step={setting.step || 0.1}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>
          </View>
        );
      default:
        return null;
    }
  };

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
          <Text style={[styles.title, { color: colors.foreground }]}>Voice Settings</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Voice Control Preferences
            </Text>
            
            {settings.map((setting) => (
              <View key={setting.id} style={[styles.settingCard, { backgroundColor: colors.card }]}>
                {renderSetting(setting)}
              </View>
            ))}
          </View>

          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Available Commands
            </Text>
            
            <View style={styles.commandList}>
              <Text style={[styles.commandCategory, { color: colors.primary }]}>Device Control</Text>
              <Text style={[styles.commandExample, { color: colors.mutedForeground }]}>
                • "Turn on living room lights"
              </Text>
              <Text style={[styles.commandExample, { color: colors.mutedForeground }]}>
                • "Turn off TV"
              </Text>
              <Text style={[styles.commandExample, { color: colors.mutedForeground }]}>
                • "Switch on bedroom lights"
              </Text>
              
              <Text style={[styles.commandCategory, { color: colors.primary }]}>Home Modes</Text>
              <Text style={[styles.commandExample, { color: colors.mutedForeground }]}>
                • "Set home mode"
              </Text>
              <Text style={[styles.commandExample, { color: colors.mutedForeground }]}>
                • "Activate sleep mode"
              </Text>
              <Text style={[styles.commandExample, { color: colors.mutedForeground }]}>
                • "Party mode"
              </Text>
              
              <Text style={[styles.commandCategory, { color: colors.primary }]}>Information</Text>
              <Text style={[styles.commandExample, { color: colors.mutedForeground }]}>
                • "What's the status?"
              </Text>
              <Text style={[styles.commandExample, { color: colors.mutedForeground }]}>
                • "What's the temperature?"
              </Text>
              <Text style={[styles.commandExample, { color: colors.mutedForeground }]}>
                • "Help"
              </Text>
            </View>
          </View>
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
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 20,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 16,
  },
  settingCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 16,
  },
  settingValue: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 4,
  },
  sliderContainer: {
    flex: 1,
    marginLeft: 16,
  },
  commandList: {
    gap: 16,
  },
  commandCategory: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 8,
  },
  commandExample: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginBottom: 4,
    paddingLeft: 8,
  },
});
