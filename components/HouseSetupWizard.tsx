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

interface HouseSetupWizardProps {
  onComplete: () => void;
  onSkip: () => void;
}

const ROOM_TYPES = [
  { id: 'living_room', name: 'Living Room', icon: 'sofa', color: '#3B82F6' },
  { id: 'bedroom', name: 'Bedroom', icon: 'bed', color: '#8B5CF6' },
  { id: 'kitchen', name: 'Kitchen', icon: 'chef-hat', color: '#EF4444' },
  { id: 'bathroom', name: 'Bathroom', icon: 'shower', color: '#06B6D4' },
  { id: 'office', name: 'Office', icon: 'desk', color: '#10B981' },
  { id: 'garage', name: 'Garage', icon: 'garage', color: '#6B7280' },
  { id: 'outdoor', name: 'Outdoor', icon: 'tree', color: '#84CC16' },
  { id: 'other', name: 'Other', icon: 'room', color: '#F59E0B' },
];

export function HouseSetupWizard({ onComplete, onSkip }: HouseSetupWizardProps) {
  const colors = useColors();
  const { addRoom, updateHouseStructure, houseStructure } = useAuth();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [houseName, setHouseName] = useState(houseStructure?.name || 'My Smart Home');
  const [houseAddress, setHouseAddress] = useState('');
  const [selectedRooms, setSelectedRooms] = useState<string[]>([]);
  const [customRoomName, setCustomRoomName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const totalSteps = 3;

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!houseName.trim()) {
        Alert.alert('Required', 'Please enter a name for your home');
        return;
      }
      
      // Update house structure with basic info
      await updateHouseStructure({
        name: houseName.trim(),
        address: houseAddress.trim() || undefined,
      });
      
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (selectedRooms.length === 0) {
        Alert.alert('Required', 'Please select at least one room');
        return;
      }
      
      // Add selected rooms to house structure
      setIsLoading(true);
      try {
        for (const roomType of selectedRooms) {
          const roomTypeData = ROOM_TYPES.find(rt => rt.id === roomType);
          if (roomTypeData) {
            await addRoom({
              name: roomTypeData.name,
              type: roomTypeData.id as any,
              icon: roomTypeData.icon,
              color: roomTypeData.color,
            });
          }
        }
        setCurrentStep(3);
      } catch (error) {
        Alert.alert('Error', 'Failed to add rooms. Please try again.');
      } finally {
        setIsLoading(false);
      }
    } else if (currentStep === 3) {
      onComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const toggleRoomSelection = (roomId: string) => {
    setSelectedRooms(prev => 
      prev.includes(roomId) 
        ? prev.filter(id => id !== roomId)
        : [...prev, roomId]
    );
  };

  const addCustomRoom = () => {
    if (!customRoomName.trim()) {
      Alert.alert('Required', 'Please enter a room name');
      return;
    }
    
    const customRoomId = `custom_${Date.now()}`;
    const customRoomType = {
      id: customRoomId,
      name: customRoomName.trim(),
      icon: 'room',
      color: '#F59E0B',
    };
    
    // Add custom room immediately
    addRoom({
      name: customRoomType.name,
      type: 'other',
      icon: customRoomType.icon,
      color: customRoomType.color,
    });
    
    setCustomRoomName('');
    Alert.alert('Success', `${customRoomType.name} added to your home`);
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.primary }]}>
        Welcome to Your Smart Home
      </Text>
      <Text style={[styles.stepDescription, { color: colors.mutedForeground }]}>
        Let's start by setting up your home information
      </Text>
      
      <View style={styles.formGroup}>
        <Text style={[styles.label, { color: colors.foreground }]}>Home Name</Text>
        <TextInput
          style={[
            styles.textInput,
            { 
              color: colors.foreground,
              borderColor: colors.border,
              backgroundColor: colors.input,
            }
          ]}
          placeholder="My Smart Home"
          placeholderTextColor={colors.mutedForeground}
          value={houseName}
          onChangeText={setHouseName}
        />
      </View>
      
      <View style={styles.formGroup}>
        <Text style={[styles.label, { color: colors.foreground }]}>Address (Optional)</Text>
        <TextInput
          style={[
            styles.textInput,
            { 
              color: colors.foreground,
              borderColor: colors.border,
              backgroundColor: colors.input,
            }
          ]}
          placeholder="123 Main St, City, State"
          placeholderTextColor={colors.mutedForeground}
          value={houseAddress}
          onChangeText={setHouseAddress}
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.primary }]}>
        Select Your Rooms
      </Text>
      <Text style={[styles.stepDescription, { color: colors.mutedForeground }]}>
        Choose the rooms in your home to get started
      </Text>
      
      <ScrollView style={styles.roomsContainer} showsVerticalScrollIndicator={false}>
        {ROOM_TYPES.map(roomType => (
          <TouchableOpacity
            key={roomType.id}
            style={[
              styles.roomCard,
              { 
                backgroundColor: selectedRooms.includes(roomType.id) ? roomType.color + '20' : colors.card,
                borderColor: selectedRooms.includes(roomType.id) ? roomType.color : colors.border,
              }
            ]}
            onPress={() => toggleRoomSelection(roomType.id)}
          >
            <View style={[styles.roomIcon, { backgroundColor: roomType.color }]}>
              <MaterialCommunityIcons name={roomType.icon as any} size={24} color="#FFFFFF" />
            </View>
            <Text style={[styles.roomName, { color: colors.foreground }]}>
              {roomType.name}
            </Text>
            {selectedRooms.includes(roomType.id) && (
              <MaterialCommunityIcons name="check-circle" size={20} color={roomType.color} />
            )}
          </TouchableOpacity>
        ))}
        
        {/* Custom Room Input */}
        <View style={[styles.customRoomContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TextInput
            style={[
              styles.customRoomInput,
              { 
                color: colors.foreground,
                backgroundColor: colors.input,
              }
            ]}
            placeholder="Add custom room..."
            placeholderTextColor={colors.mutedForeground}
            value={customRoomName}
            onChangeText={setCustomRoomName}
          />
          <TouchableOpacity
            style={[styles.addCustomButton, { backgroundColor: colors.primary }]}
            onPress={addCustomRoom}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <View style={styles.successContainer}>
        <View style={[styles.successIcon, { backgroundColor: colors.primary + '20' }]}>
          <MaterialCommunityIcons name="home-variant" size={60} color={colors.primary} />
        </View>
        <Text style={[styles.successTitle, { color: colors.primary }]}>
          Setup Complete!
        </Text>
        <Text style={[styles.successDescription, { color: colors.mutedForeground }]}>
          Your smart home is ready. You've successfully set up:
        </Text>
        
        <View style={styles.summaryContainer}>
          <View style={styles.summaryItem}>
            <MaterialCommunityIcons name="home" size={20} color={colors.primary} />
            <Text style={[styles.summaryText, { color: colors.foreground }]}>
              Home: {houseName}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <MaterialCommunityIcons name="door" size={20} color={colors.primary} />
            <Text style={[styles.summaryText, { color: colors.foreground }]}>
              {selectedRooms.length} Rooms configured
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <MaterialCommunityIcons name="lightbulb" size={20} color={colors.primary} />
            <Text style={[styles.summaryText, { color: colors.foreground }]}>
              Ready to add devices
            </Text>
          </View>
        </View>
        
        <Text style={[styles.nextSteps, { color: colors.mutedForeground }]}>
          Next, you'll be able to add your smart devices and create automation routines.
        </Text>
      </View>
    </View>
  );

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
              Step {currentStep} of {totalSteps}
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
          
          <TouchableOpacity onPress={onSkip}>
            <Text style={[styles.skipText, { color: colors.background }]}>Skip</Text>
          </TouchableOpacity>
        </View>

        {/* Step Content */}
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.nextButton, { backgroundColor: colors.primary }]}
            onPress={handleNext}
            disabled={isLoading}
          >
            <Text style={[styles.nextButtonText, { color: colors.background }]}>
              {isLoading ? 'Loading...' : currentStep === 3 ? 'Get Started' : 'Next'}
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
  formGroup: {
    marginBottom: 24,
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
  roomsContainer: {
    flex: 1,
  },
  roomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
  },
  roomIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  roomName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
  },
  customRoomContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginTop: 16,
  },
  customRoomInput: {
    flex: 1,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 8,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  addCustomButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    marginBottom: 16,
  },
  successDescription: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  summaryContainer: {
    width: '100%',
    marginBottom: 32,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    marginLeft: 12,
  },
  nextSteps: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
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
