import { useState, useCallback } from 'react';
import * as Speech from 'expo-speech';
import { useHome } from '@/context/HomeContext';

export interface VoiceCommand {
  command: string;
  action: () => void;
  response: string;
}

export function useVoiceControl() {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { allDevices, rooms, toggleDevice, setMode, automations } = useHome();

  const speak = useCallback(async (text: string) => {
    setIsSpeaking(true);
    try {
      await Speech.speak(text, {
        language: 'en',
        pitch: 1.0,
        rate: 0.9,
        volume: 1.0,
      });
    } catch (error) {
      console.error('Speech error:', error);
    } finally {
      setIsSpeaking(false);
    }
  }, []);

  const parseVoiceCommand = useCallback((transcript: string): VoiceCommand | null => {
    const normalizedText = transcript.toLowerCase().trim();

    // Device control commands
    if (normalizedText.includes('turn on') || normalizedText.includes('switch on')) {
      const deviceName = normalizedText.replace(/turn on|switch on/g, '').trim();
      const device = allDevices.find(d => 
        d.name.toLowerCase().includes(deviceName) || 
        deviceName.includes(d.name.toLowerCase())
      );
      
      if (device) {
        return {
          command: transcript,
          action: () => toggleDevice(device.id),
          response: `Turning on ${device.name}`
        };
      }
    }

    if (normalizedText.includes('turn off') || normalizedText.includes('switch off')) {
      const deviceName = normalizedText.replace(/turn off|switch off/g, '').trim();
      const device = allDevices.find(d => 
        d.name.toLowerCase().includes(deviceName) || 
        deviceName.includes(d.name.toLowerCase())
      );
      
      if (device) {
        return {
          command: transcript,
          action: () => toggleDevice(device.id),
          response: `Turning off ${device.name}`
        };
      }
    }

    // Room control commands
    if (normalizedText.includes('lights on')) {
      const roomName = normalizedText.replace(/lights on/g, '').trim();
      const room = rooms.find(r => 
        r.name.toLowerCase().includes(roomName) || 
        roomName.includes(r.name.toLowerCase())
      );
      
      if (room) {
        const lightDevices = room.devices.filter(d => d.type === 'light');
        return {
          command: transcript,
          action: () => lightDevices.forEach(d => toggleDevice(d.id)),
          response: `Turning on lights in ${room.name}`
        };
      }
    }

    if (normalizedText.includes('lights off')) {
      const roomName = normalizedText.replace(/lights off/g, '').trim();
      const room = rooms.find(r => 
        r.name.toLowerCase().includes(roomName) || 
        roomName.includes(r.name.toLowerCase())
      );
      
      if (room) {
        const lightDevices = room.devices.filter(d => d.type === 'light');
        return {
          command: transcript,
          action: () => lightDevices.forEach(d => toggleDevice(d.id)),
          response: `Turning off lights in ${room.name}`
        };
      }
    }

    // Mode commands
    if (normalizedText.includes('home mode')) {
      return {
        command: transcript,
        action: () => setMode('home'),
        response: 'Activating home mode'
      };
    }

    if (normalizedText.includes('away mode')) {
      return {
        command: transcript,
        action: () => setMode('away'),
        response: 'Activating away mode'
      };
    }

    if (normalizedText.includes('sleep mode')) {
      return {
        command: transcript,
        action: () => setMode('sleep'),
        response: 'Activating sleep mode'
      };
    }

    if (normalizedText.includes('party mode')) {
      return {
        command: transcript,
        action: () => setMode('party'),
        response: 'Activating party mode'
      };
    }

    // Status commands
    if (normalizedText.includes('status') || normalizedText.includes('what\'s on')) {
      const activeDevices = allDevices.filter(d => d.isOn);
      const deviceNames = activeDevices.map(d => d.name).join(', ');
      return {
        command: transcript,
        action: () => {},
        response: `Currently active devices are: ${deviceNames || 'none'}`
      };
    }

    // Temperature commands
    if (normalizedText.includes('temperature') || normalizedText.includes('thermostat')) {
      const climateDevices = allDevices.filter(d => d.type === 'climate');
      if (climateDevices.length > 0) {
        const avgTemp = climateDevices.reduce((sum, d) => sum + (d.value || 0), 0) / climateDevices.length;
        return {
          command: transcript,
          action: () => {},
          response: `Current temperature is ${Math.round(avgTemp)} degrees`
        };
      }
    }

    // Help command
    if (normalizedText.includes('help') || normalizedText.includes('what can you do')) {
      return {
        command: transcript,
        action: () => {},
        response: 'You can say commands like: turn on living room lights, set home mode, what\'s the status, or turn off TV'
      };
    }

    return null;
  }, [allDevices, rooms, toggleDevice, setMode]);

  const processVoiceCommand = useCallback(async (transcript: string) => {
    setLastCommand(transcript);
    
    const command = parseVoiceCommand(transcript);
    
    if (command) {
      try {
        await command.action();
        await speak(command.response);
      } catch (error) {
        console.error('Command execution error:', error);
        await speak('Sorry, I had trouble with that command');
      }
    } else {
      await speak('I didn\'t understand that command. Try saying "help" for available commands');
    }
  }, [parseVoiceCommand, speak]);

  const startListening = useCallback(() => {
    setIsListening(true);
    // Simply set listening state - the actual command input will be handled by the VoiceCommandInput modal
    setTimeout(() => {
      setIsListening(false);
    }, 100);
  }, []);

  const stopListening = useCallback(async () => {
    setIsListening(false);
    // In a real implementation, you'd stop the recording here
  }, []);

  return {
    isListening,
    isSpeaking,
    lastCommand,
    startListening,
    stopListening,
    processVoiceCommand,
    speak,
    // Temporary fallback values for voice customization
    voiceSettings: { voice: 'default', language: 'en-US', pitch: 1.0, rate: 0.9, volume: 1.0 },
    currentPreset: 'default',
    voicePresets: [],
    setVoicePreset: () => {},
    updateVoiceSetting: () => {},
    previewVoice: speak,
  };
}
