import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import * as Haptics from 'expo-haptics';

interface QuickAddDeviceModalProps {
  visible: boolean;
  onClose: () => void;
  onAddDevice: (deviceType: string, deviceName: string) => void;
  roomName: string;
  roomId: string;
}

const DEVICE_TYPES = [
  { type: 'light', name: 'Light', icon: 'lightbulb', color: '#FCD34D' },
  { type: 'thermostat', name: 'Thermostat', icon: 'thermostat', color: '#60A5FA' },
  { type: 'security_camera', name: 'Security Camera', icon: 'camera', color: '#EF4444' },
  { type: 'smart_lock', name: 'Smart Lock', icon: 'lock', color: '#34D399' },
  { type: 'speaker', name: 'Speaker', icon: 'speaker', color: '#A78BFA' },
  { type: 'tv', name: 'TV', icon: 'television', color: '#60A5FA' },
  { type: 'switch', name: 'Smart Switch', icon: 'toggle-switch', color: '#6B7280' },
  { type: 'sensor', name: 'Sensor', icon: 'radar', color: '#00C4B4' },
  { type: 'other', name: 'Other Device', icon: 'devices', color: '#6B7280' },
];

export function QuickAddDeviceModal({ visible, onClose, onAddDevice, roomName, roomId }: QuickAddDeviceModalProps) {
  const colors = useColors();
  const [selectedType, setSelectedType] = useState('');
  const [deviceName, setDeviceName] = useState('');

  const handleAdd = () => {
    if (!selectedType) {
      Alert.alert('Required', 'Please select a device type');
      return;
    }

    if (!deviceName.trim()) {
      Alert.alert('Required', 'Please enter a device name');
      return;
    }

    onAddDevice(selectedType, deviceName.trim());
    handleClose();
  };

  const handleClose = () => {
    setSelectedType('');
    setDeviceName('');
    onClose();
  };

  const getDeviceIcon = (deviceType: string) => {
    const device = DEVICE_TYPES.find(d => d.type === deviceType);
    return device || DEVICE_TYPES[DEVICE_TYPES.length - 1]; // fallback to 'other'
  };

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
            Add Device to {roomName}
          </Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <MaterialCommunityIcons name="close" size={24} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* Device Type Selection */}
        <View style={styles.content}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Device Type
          </Text>
          <ScrollView style={styles.deviceTypesList} showsVerticalScrollIndicator={false}>
            {DEVICE_TYPES.map((device) => (
              <TouchableOpacity
                key={device.type}
                style={[
                  styles.deviceTypeOption,
                  {
                    backgroundColor: selectedType === device.type ? colors.primary + '20' : colors.card,
                    borderColor: selectedType === device.type ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  setSelectedType(device.type);
                  if (!deviceName) {
                    const defaultName = device.name === 'Light' ? `${roomName} Light` :
                                     device.name === 'Speaker' ? `${roomName} Speaker` :
                                     `${roomName} ${device.name}`;
                    setDeviceName(defaultName);
                  }
                }}
              >
                <View style={[styles.deviceTypeIcon, { backgroundColor: device.color + '20' }]}>
                  <MaterialCommunityIcons name={device.icon as any} size={24} color={device.color} />
                </View>
                <Text style={[styles.deviceTypeName, { color: colors.foreground }]}>
                  {device.name}
                </Text>
                {selectedType === device.type && (
                  <MaterialCommunityIcons name="check-circle" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Device Name Input */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 20 }]}>
            Device Name
          </Text>
          <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.input }]}>
            <MaterialCommunityIcons 
              name="pencil" 
              size={20} 
              color={colors.mutedForeground} 
              style={styles.inputIcon} 
            />
            <TextInput
              style={[styles.textInput, { color: colors.foreground }]}
              placeholder="Enter device name..."
              placeholderTextColor={colors.mutedForeground}
              value={deviceName}
              onChangeText={setDeviceName}
            />
          </View>

          {/* Add Button */}
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            onPress={handleAdd}
          >
            <Text style={[styles.addButtonText, { color: '#FFFFFF' }]}>
              Add Device
            </Text>
            <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" style={styles.addIcon} />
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
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 12,
    color: '#333333',
  },
  deviceTypesList: {
    maxHeight: 200,
    marginBottom: 16,
  },
  deviceTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  deviceTypeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  deviceTypeName: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    flex: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  addButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginRight: 8,
  },
  addIcon: {
    marginLeft: 8,
  },
});
