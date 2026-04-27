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

interface QuickAddRoomModalProps {
  visible: boolean;
  onClose: () => void;
  onAddRoom: (roomName: string, roomType: string) => void;
}

const ROOM_TYPES = [
  { type: 'living_room', name: 'Living Room', icon: 'sofa', color: '#60A5FA' },
  { type: 'bedroom', name: 'Bedroom', icon: 'bed', color: '#A78BFA' },
  { type: 'kitchen', name: 'Kitchen', icon: 'chef-hat', color: '#F59E0B' },
  { type: 'bathroom', name: 'Bathroom', icon: 'shower', color: '#10B981' },
  { type: 'office', name: 'Office', icon: 'desktop-classic', color: '#6366F1' },
  { type: 'garage', name: 'Garage', icon: 'garage', color: '#6B7280' },
  { type: 'outdoor', name: 'Outdoor', icon: 'tree', color: '#059669' },
  { type: 'other', name: 'Other', icon: 'cube-outline', color: '#6B7280' },
];

export function QuickAddRoomModal({ visible, onClose, onAddRoom }: QuickAddRoomModalProps) {
  const colors = useColors();
  const [selectedType, setSelectedType] = useState('living_room');
  const [roomName, setRoomName] = useState('');

  const handleAdd = () => {
    if (!roomName.trim()) {
      Alert.alert('Required', 'Please enter a room name');
      return;
    }

    onAddRoom(roomName.trim(), selectedType);
    handleClose();
  };

  const handleClose = () => {
    setSelectedType('living_room');
    setRoomName('');
    onClose();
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
            Add New Room
          </Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <MaterialCommunityIcons name="close" size={24} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Room Type Selection */}
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Room Type
          </Text>
          <ScrollView style={styles.roomTypesList} showsVerticalScrollIndicator={false}>
            {ROOM_TYPES.map((room) => (
              <TouchableOpacity
                key={room.type}
                style={[
                  styles.roomTypeOption,
                  {
                    backgroundColor: selectedType === room.type ? colors.primary + '20' : colors.card,
                    borderColor: selectedType === room.type ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedType(room.type)}
              >
                <View style={[styles.roomTypeIcon, { backgroundColor: room.color + '20' }]}>
                  <MaterialCommunityIcons name={room.icon as any} size={24} color={room.color} />
                </View>
                <Text style={[styles.roomTypeName, { color: colors.foreground }]}>
                  {room.name}
                </Text>
                {selectedType === room.type && (
                  <MaterialCommunityIcons name="check-circle" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Room Name Input */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 20 }]}>
            Room Name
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
              placeholder="Enter room name..."
              placeholderTextColor={colors.mutedForeground}
              value={roomName}
              onChangeText={setRoomName}
            />
          </View>

          {/* Add Button */}
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            onPress={handleAdd}
          >
            <Text style={[styles.addButtonText, { color: '#FFFFFF' }]}>
              Add Room
            </Text>
            <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" style={styles.addIcon} />
          </TouchableOpacity>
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
  roomTypesList: {
    maxHeight: 200,
    marginBottom: 16,
  },
  roomTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  roomTypeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  roomTypeName: {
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
