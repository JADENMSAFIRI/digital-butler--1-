import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, View, Animated } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useVoiceControl } from '@/hooks/useVoiceControl';
import { VoiceCommandInput } from '@/components/VoiceCommandInput';

interface VoiceControlButtonProps {
  size?: number;
  style?: any;
}

export function VoiceControlButton({ size = 60, style }: VoiceControlButtonProps) {
  const colors = useColors();
  const { isListening, isSpeaking, startListening, stopListening } = useVoiceControl();
  const [showCommandInput, setShowCommandInput] = useState(false);
  
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (isListening) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening, pulseAnim]);

  const handlePress = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowCommandInput(true);
  };

  const buttonStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: colors.primary,
    transform: [{ scale: pulseAnim }],
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={[styles.button, buttonStyle]}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons 
          name="microphone-outline" 
          size={size * 0.4} 
          color="white" 
        />
      </TouchableOpacity>
      
      <VoiceCommandInput
        visible={showCommandInput}
        onClose={() => setShowCommandInput(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
