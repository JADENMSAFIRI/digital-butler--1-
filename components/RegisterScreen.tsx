import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';

interface RegisterScreenProps {
  onSwitchToLogin: () => void;
  onSuccess: () => void;
}

export function RegisterScreen({ onSwitchToLogin, onSuccess }: RegisterScreenProps) {
  const colors = useColors();
  const { register, isLoading } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (formData.phone && !/^\+?[\d\s-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    const result = await register({
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || undefined,
      password: formData.password,
    });
    
    if (result.success) {
      onSuccess();
    } else {
      Alert.alert('Registration Failed', result.error || 'An error occurred during registration');
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.primary, colors.secondary]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Logo and Title */}
            <View style={styles.header}>
              <View style={[styles.logoContainer, { backgroundColor: colors.background }]}>
                <MaterialCommunityIcons name="home-plus" size={60} color={colors.primary} />
              </View>
              <Text style={[styles.title, { color: colors.background }]}>Create Account</Text>
              <Text style={[styles.subtitle, { color: colors.background }]}>
                Start your smart home journey
              </Text>
            </View>

            {/* Registration Form */}
            <View style={[styles.formContainer, { backgroundColor: colors.background }]}>
              <Text style={[styles.formTitle, { color: colors.primary }]}>Sign Up</Text>
              
              {/* Name Input */}
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons 
                  name="account" 
                  size={20} 
                  color={colors.mutedForeground} 
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[
                    styles.input,
                    { 
                      color: colors.foreground,
                      borderColor: errors.name ? colors.destructive : colors.border,
                      backgroundColor: colors.input,
                    }
                  ]}
                  placeholder="Full name"
                  placeholderTextColor={colors.mutedForeground}
                  value={formData.name}
                  onChangeText={(value) => updateFormData('name', value)}
                  autoCapitalize="words"
                />
              </View>
              {errors.name && <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.name}</Text>}

              {/* Email Input */}
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons 
                  name="email" 
                  size={20} 
                  color={colors.mutedForeground} 
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[
                    styles.input,
                    { 
                      color: colors.foreground,
                      borderColor: errors.email ? colors.destructive : colors.border,
                      backgroundColor: colors.input,
                    }
                  ]}
                  placeholder="Email address"
                  placeholderTextColor={colors.mutedForeground}
                  value={formData.email}
                  onChangeText={(value) => updateFormData('email', value)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              {errors.email && <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.email}</Text>}

              {/* Phone Input */}
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons 
                  name="phone" 
                  size={20} 
                  color={colors.mutedForeground} 
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[
                    styles.input,
                    { 
                      color: colors.foreground,
                      borderColor: errors.phone ? colors.destructive : colors.border,
                      backgroundColor: colors.input,
                    }
                  ]}
                  placeholder="Phone number (optional)"
                  placeholderTextColor={colors.mutedForeground}
                  value={formData.phone}
                  onChangeText={(value) => updateFormData('phone', value)}
                  keyboardType="phone-pad"
                />
              </View>
              {errors.phone && <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.phone}</Text>}

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons 
                  name="lock" 
                  size={20} 
                  color={colors.mutedForeground} 
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[
                    styles.input,
                    { 
                      color: colors.foreground,
                      borderColor: errors.password ? colors.destructive : colors.border,
                      backgroundColor: colors.input,
                    }
                  ]}
                  placeholder="Password"
                  placeholderTextColor={colors.mutedForeground}
                  value={formData.password}
                  onChangeText={(value) => updateFormData('password', value)}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <MaterialCommunityIcons
                    name={showPassword ? "eye-off" : "eye"}
                    size={20}
                    color={colors.mutedForeground}
                  />
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.password}</Text>}

              {/* Confirm Password Input */}
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons 
                  name="lock-check" 
                  size={20} 
                  color={colors.mutedForeground} 
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[
                    styles.input,
                    { 
                      color: colors.foreground,
                      borderColor: errors.confirmPassword ? colors.destructive : colors.border,
                      backgroundColor: colors.input,
                    }
                  ]}
                  placeholder="Confirm password"
                  placeholderTextColor={colors.mutedForeground}
                  value={formData.confirmPassword}
                  onChangeText={(value) => updateFormData('confirmPassword', value)}
                  secureTextEntry={!showConfirmPassword}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <MaterialCommunityIcons
                    name={showConfirmPassword ? "eye-off" : "eye"}
                    size={20}
                    color={colors.mutedForeground}
                  />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.confirmPassword}</Text>}

              {/* Register Button */}
              <TouchableOpacity
                style={[styles.registerButton, { backgroundColor: colors.primary }]}
                onPress={handleRegister}
                disabled={isLoading}
              >
                <Text style={[styles.registerButtonText, { color: colors.background }]}>
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </Text>
              </TouchableOpacity>

              {/* Sign In Link */}
              <View style={styles.signinContainer}>
                <Text style={[styles.signinText, { color: colors.mutedForeground }]}>
                  Already have an account?{' '}
                </Text>
                <TouchableOpacity onPress={onSwitchToLogin}>
                  <Text style={[styles.signinLink, { color: colors.primary }]}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    opacity: 0.9,
  },
  formContainer: {
    borderRadius: 20,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 24,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    zIndex: 1,
  },
  input: {
    flex: 1,
    height: 56,
    borderWidth: 1,
    borderRadius: 12,
    paddingLeft: 48,
    paddingRight: 16,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    padding: 4,
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: -8,
    marginBottom: 16,
  },
  registerButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  signinContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signinText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  signinLink: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
