import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useVoiceControl } from '@/hooks/useVoiceControl';

interface VoiceCommandInputProps {
  visible: boolean;
  onClose: () => void;
}

export function VoiceCommandInput({ visible, onClose }: VoiceCommandInputProps) {
  const colors = useColors();
  const [command, setCommand] = useState('');
  const { processVoiceCommand } = useVoiceControl();

  const handleExecuteCommand = async () => {
    if (!command.trim()) {
      Alert.alert('Required', 'Please enter a command');
      return;
    }

    try {
      await processVoiceCommand(command.trim());
      setCommand('');
      onClose();
    } catch (error) {
      console.error('Command error:', error);
    }
  };

  const handleClose = () => {
    setCommand('');
    onClose();
  };

  const commandExamples = [
    'Turn on living room lights',
    'Turn off TV',
    'Set home mode',
    'What\'s the status?',
    'Turn on bedroom lights',
    'Help'
  ];

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Voice Command
          </Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <MaterialCommunityIcons name="close" size={24} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            Type your command below or use the examples:
          </Text>

          {/* Command Input */}
          <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.input }]}>
            <MaterialCommunityIcons 
              name="microphone" 
              size={20} 
              color={colors.mutedForeground} 
              style={styles.inputIcon} 
            />
            <TextInput
              style={[styles.textInput, { color: colors.foreground }]}
              placeholder="Enter your command..."
              placeholderTextColor={colors.mutedForeground}
              value={command}
              onChangeText={setCommand}
              multiline
              autoFocus
              onSubmitEditing={handleExecuteCommand}
            />
          </View>

          {/* Examples */}
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Example Commands:
          </Text>
          <View style={styles.examplesContainer}>
            {commandExamples.map((example, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.exampleButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => setCommand(example)}
              >
                <Text style={[styles.exampleText, { color: colors.foreground }]}>
                  {example}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Execute Button */}
          <TouchableOpacity
            style={[styles.executeButton, { backgroundColor: colors.primary }]}
            onPress={handleExecuteCommand}
          >
            <MaterialCommunityIcons name="play" size={20} color="#FFFFFF" />
            <Text style={[styles.executeButtonText, { color: '#FFFFFF' }]}>
              Execute Command
            </Text>
          </TouchableOpacity>
        </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  description: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    minHeight: 50,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 12,
  },
  examplesContainer: {
    marginBottom: 20,
  },
  exampleButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  executeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  executeButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
});
