import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { Device } from '@/context/AuthContext';

interface DeviceSetupScreenProps {
  onComplete: () => void;
  onSkip: () => void;
}

const DEVICE_TYPES = [
  { id: 'light', name: 'Smart Light', icon: 'lightbulb', color: '#FBBF24' },
  { id: 'thermostat', name: 'Thermostat', icon: 'thermostat', color: '#EF4444' },
  { id: 'security_camera', name: 'Security Camera', icon: 'cctv', color: '#8B5CF6' },
  { id: 'smart_lock', name: 'Smart Lock', icon: 'lock', color: '#10B981' },
  { id: 'speaker', name: 'Smart Speaker', icon: 'speaker', color: '#3B82F6' },
  { id: 'tv', name: 'Smart TV', icon: 'television', color: '#6B7280' },
  { id: 'switch', name: 'Smart Switch', icon: 'toggle-switch', color: '#F59E0B' },
  { id: 'sensor', name: 'Sensor', icon: 'radar', color: '#06B6D4' },
  { id: 'other', name: 'Other Device', icon: 'devices', color: '#EC4899' },
];

export function DeviceSetupScreen({ onComplete, onSkip }: DeviceSetupScreenProps) {
  const colors = useColors();
  const { addDevice, houseStructure } = useAuth();
  
  const [selectedDevices, setSelectedDevices] = useState<Array<{
    type: string;
    name: string;
    room: string;
    manufacturer?: string;
    model?: string;
  }>>([]);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedType, setSelectedType] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const totalSteps = 2;

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!selectedType) {
        Alert.alert('Required', 'Please select a device type');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!deviceName.trim() || !selectedRoom) {
        Alert.alert('Required', 'Please enter device name and select a room');
        return;
      }
      
      const deviceData = {
        type: selectedType as Device['type'],
        name: deviceName.trim(),
        room: selectedRoom,
        manufacturer: manufacturer.trim() || undefined,
        model: model.trim() || undefined,
        status: 'online' as const,
        isOn: false,
        properties: {
          isOn: false,
          value: selectedType === 'thermostat' ? 22 : selectedType === 'light' ? 100 : 0,
          brightness: selectedType === 'light' ? 100 : undefined,
          temperature: selectedType === 'thermostat' ? 22 : undefined,
        },
      };
      
      setIsLoading(true);
      try {
        await addDevice(deviceData);
        
        setSelectedDevices(prev => [...prev, deviceData]);
        
        // Reset form for next device
        setDeviceName('');
        setSelectedType('');
        setSelectedRoom('');
        setManufacturer('');
        setModel('');
        setCurrentStep(1);
        
        Alert.alert('Success', 'Device added successfully!');
      } catch (error) {
        Alert.alert('Error', 'Failed to add device. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleDone = () => {
    if (selectedDevices.length > 0) {
      Alert.alert(
        'Setup Complete',
        `You've added ${selectedDevices.length} device${selectedDevices.length > 1 ? 's' : ''}. Ready to start using your smart home?`,
        [
          { text: 'Add More', style: 'cancel' },
          { text: 'Done', onPress: onComplete },
        ]
      );
    } else {
      onComplete();
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.primary }]}>
        Add Smart Device
      </Text>
      <Text style={[styles.stepDescription, { color: colors.mutedForeground }]}>
        What type of device would you like to add?
      </Text>
      
      <ScrollView style={styles.deviceTypesContainer} showsVerticalScrollIndicator={false}>
        {DEVICE_TYPES.map(deviceType => (
          <TouchableOpacity
            key={deviceType.id}
            style={[
              styles.deviceTypeCard,
              { 
                backgroundColor: selectedType === deviceType.id ? deviceType.color + '20' : colors.card,
                borderColor: selectedType === deviceType.id ? deviceType.color : colors.border,
              }
            ]}
            onPress={() => setSelectedType(deviceType.id)}
          >
            <View style={[styles.deviceTypeIcon, { backgroundColor: deviceType.color }]}>
              <MaterialCommunityIcons name={deviceType.icon as any} size={24} color="#FFFFFF" />
            </View>
            <Text style={[styles.deviceTypeName, { color: colors.foreground }]}>
              {deviceType.name}
            </Text>
            {selectedType === deviceType.id && (
              <MaterialCommunityIcons name="check-circle" size={20} color={deviceType.color} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderStep2 = () => {
    const selectedDeviceType = DEVICE_TYPES.find(dt => dt.id === selectedType);
    
    return (
      <View style={styles.stepContainer}>
        <Text style={[styles.stepTitle, { color: colors.primary }]}>
          Configure Device
        </Text>
        <Text style={[styles.stepDescription, { color: colors.mutedForeground }]}>
          Tell us about your {selectedDeviceType?.name || 'device'}
        </Text>
        
        <View style={styles.formContainer}>
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>Device Name</Text>
            <TextInput
              style={[
                styles.textInput,
                { 
                  color: colors.foreground,
                  borderColor: colors.border,
                  backgroundColor: colors.input,
                }
              ]}
              placeholder={`e.g., Living Room ${selectedDeviceType?.name || 'Device'}`}
              placeholderTextColor={colors.mutedForeground}
              value={deviceName}
              onChangeText={setDeviceName}
            />
          </View>
          
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>Room</Text>
            <ScrollView style={styles.roomsList} showsVerticalScrollIndicator={false}>
              {houseStructure?.rooms.map(room => (
                <TouchableOpacity
                  key={room.id}
                  style={[
                    styles.roomOption,
                    { 
                      backgroundColor: selectedRoom === room.id ? colors.primary + '20' : colors.input,
                      borderColor: selectedRoom === room.id ? colors.primary : colors.border,
                    }
                  ]}
                  onPress={() => setSelectedRoom(room.id)}
                >
                  <View style={[styles.roomIcon, { backgroundColor: room.color }]}>
                    <MaterialCommunityIcons name={room.icon as any} size={16} color="#FFFFFF" />
                  </View>
                  <Text style={[styles.roomName, { color: colors.foreground }]}>
                    {room.name}
                  </Text>
                  {selectedRoom === room.id && (
                    <MaterialCommunityIcons name="check" size={16} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>Manufacturer (Optional)</Text>
            <TextInput
              style={[
                styles.textInput,
                { 
                  color: colors.foreground,
                  borderColor: colors.border,
                  backgroundColor: colors.input,
                }
              ]}
              placeholder="e.g., Philips, Google, Amazon"
              placeholderTextColor={colors.mutedForeground}
              value={manufacturer}
              onChangeText={setManufacturer}
            />
          </View>
          
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.foreground }]}>Model (Optional)</Text>
            <TextInput
              style={[
                styles.textInput,
                { 
                  color: colors.foreground,
                  borderColor: colors.border,
                  backgroundColor: colors.input,
                }
              ]}
              placeholder="e.g., Hue, Nest, Echo"
              placeholderTextColor={colors.mutedForeground}
              value={model}
              onChangeText={setModel}
            />
          </View>
        </View>
        
        {/* Added Devices Summary */}
        {selectedDevices.length > 0 && (
          <View style={[styles.summaryContainer, { backgroundColor: colors.card }]}>
            <Text style={[styles.summaryTitle, { color: colors.primary }]}>
              Added Devices ({selectedDevices.length})
            </Text>
            {selectedDevices.map((device, index) => (
              <View key={index} style={styles.summaryItem}>
                <MaterialCommunityIcons 
                  name={DEVICE_TYPES.find(dt => dt.id === device.type)?.icon as any} 
                  size={16} 
                  color={colors.mutedForeground} 
                />
                <Text style={[styles.summaryText, { color: colors.foreground }]}>
                  {device.name}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.primary, colors.secondary]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      <View style={styles.content}>
        {/* Progress Header */}
        <View style={styles.progressHeader}>
          <TouchableOpacity onPress={handleBack} disabled={currentStep === 1}>
            <MaterialCommunityIcons 
              name="arrow-left" 
              size={24} 
              color={currentStep === 1 ? colors.muted : colors.background} 
            />
          </TouchableOpacity>
          
          <View style={styles.progressContainer}>
            <Text style={[styles.progressText, { color: colors.background }]}>
              Add Device {currentStep === 1 ? '(Type)' : '(Details)'}
            </Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { 
                    backgroundColor: colors.background,
                    width: `${(currentStep / totalSteps) * 100}%`,
                  }
                ]} 
              />
            </View>
          </View>
          
          <TouchableOpacity onPress={handleDone}>
            <Text style={[styles.skipText, { color: colors.background }]}>
              {selectedDevices.length > 0 ? 'Done' : 'Skip'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Step Content */}
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.nextButton, { backgroundColor: colors.primary }]}
            onPress={handleNext}
            disabled={isLoading}
          >
            <Text style={[styles.nextButtonText, { color: colors.background }]}>
              {isLoading ? 'Adding...' : currentStep === 2 ? 'Add Device' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 20,
    paddingBottom: 32,
  },
  progressContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 20,
  },
  progressText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    width: '100%',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  skipText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  stepContent: {
    flex: 1,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  deviceTypesContainer: {
    flex: 1,
  },
  deviceTypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
  },
  deviceTypeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  deviceTypeName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
  },
  formContainer: {
    flex: 1,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
    marginBottom: 8,
  },
  textInput: {
    height: 56,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  roomsList: {
    maxHeight: 120,
  },
  roomOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
  },
  roomIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  roomName: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  summaryContainer: {
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 12,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginLeft: 8,
  },
  actionContainer: {
    paddingBottom: 32,
  },
  nextButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
