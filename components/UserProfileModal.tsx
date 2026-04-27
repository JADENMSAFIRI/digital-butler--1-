import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';

interface UserProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export function UserProfileModal({ visible, onClose }: UserProfileModalProps) {
  const colors = useColors();
  const { user, updateUser, logout } = useAuth();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Required', 'Name is required');
      return;
    }
    
    if (!formData.email.trim()) {
      Alert.alert('Required', 'Email is required');
      return;
    }
    
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      Alert.alert('Invalid', 'Please enter a valid email');
      return;
    }
    
    setIsLoading(true);
    try {
      await updateUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
      });
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
    setIsEditing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            onClose();
          }
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <MaterialCommunityIcons name="close" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
          <TouchableOpacity onPress={isEditing ? handleSave : () => setIsEditing(true)}>
            <Text style={[styles.headerAction, { color: colors.primary }]}>
              {isEditing ? 'Save' : 'Edit'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <View style={[styles.avatarContainer, { backgroundColor: colors.primary + '20' }]}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
              ) : (
                <MaterialCommunityIcons name="account" size={60} color={colors.primary} />
              )}
            </View>
            <Text style={[styles.userName, { color: colors.foreground }]}>
              {user?.name}
            </Text>
            <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>
              {user?.email}
            </Text>
          </View>

          {/* Profile Information */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>Personal Information</Text>
            
            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="account" size={20} color={colors.mutedForeground} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Name</Text>
                {isEditing ? (
                  <TextInput
                    style={[
                      styles.infoInput,
                      { 
                        color: colors.foreground,
                        borderColor: colors.border,
                        backgroundColor: colors.input,
                      }
                    ]}
                    value={formData.name}
                    onChangeText={(value) => setFormData(prev => ({ ...prev, name: value }))}
                  />
                ) : (
                  <Text style={[styles.infoValue, { color: colors.foreground }]}>
                    {user?.name}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="email" size={20} color={colors.mutedForeground} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Email</Text>
                {isEditing ? (
                  <TextInput
                    style={[
                      styles.infoInput,
                      { 
                        color: colors.foreground,
                        borderColor: colors.border,
                        backgroundColor: colors.input,
                      }
                    ]}
                    value={formData.email}
                    onChangeText={(value) => setFormData(prev => ({ ...prev, email: value }))}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                ) : (
                  <Text style={[styles.infoValue, { color: colors.foreground }]}>
                    {user?.email}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="phone" size={20} color={colors.mutedForeground} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Phone</Text>
                {isEditing ? (
                  <TextInput
                    style={[
                      styles.infoInput,
                      { 
                        color: colors.foreground,
                        borderColor: colors.border,
                        backgroundColor: colors.input,
                      }
                    ]}
                    value={formData.phone}
                    onChangeText={(value) => setFormData(prev => ({ ...prev, phone: value }))}
                    keyboardType="phone-pad"
                  />
                ) : (
                  <Text style={[styles.infoValue, { color: colors.foreground }]}>
                    {user?.phone || 'Not provided'}
                  </Text>
                )}
              </View>
            </View>
          </View>

          {/* Account Information */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>Account Information</Text>
            
            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="calendar" size={20} color={colors.mutedForeground} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Member Since</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>
                  {user?.createdAt ? formatDate(user.createdAt) : 'Unknown'}
                </Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="clock" size={20} color={colors.mutedForeground} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Last Login</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>
                  {user?.lastLoginAt ? formatDate(user.lastLoginAt) : 'Unknown'}
                </Text>
              </View>
            </View>
          </View>

          {/* Actions */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>Actions</Text>
            
            <TouchableOpacity style={styles.actionItem} onPress={handleLogout}>
              <MaterialCommunityIcons name="logout" size={20} color={colors.destructive} />
              <Text style={[styles.actionText, { color: colors.destructive }]}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Edit Actions */}
        {isEditing && (
          <View style={[styles.editActions, { backgroundColor: colors.card }]}>
            <TouchableOpacity
              style={[styles.cancelButton, { borderColor: colors.border }]}
              onPress={handleCancel}
            >
              <Text style={[styles.cancelButtonText, { color: colors.foreground }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.primary }]}
              onPress={handleSave}
              disabled={isLoading}
            >
              <Text style={[styles.saveButtonText, { color: colors.background }]}>
                {isLoading ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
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
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  headerAction: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  section: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  infoInput: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
    marginLeft: 12,
  },
  editActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
  },
  saveButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Inter_500Medium',
  },
});
