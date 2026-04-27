import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { LoginScreen } from './LoginScreen';
import { RegisterScreen } from './RegisterScreen';
import { HouseSetupWizard } from './HouseSetupWizard';
import { DeviceSetupScreen } from './DeviceSetupScreen';

type AuthStep = 'login' | 'register' | 'houseSetup' | 'deviceSetup' | 'main';

export function AuthFlow({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isFirstTime, isLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState<AuthStep>('login');

  useEffect(() => {
    if (isLoading) return;
    
    if (isAuthenticated) {
      if (isFirstTime) {
        setCurrentStep('houseSetup');
      } else {
        setCurrentStep('main');
      }
    } else {
      setCurrentStep('login');
    }
  }, [isAuthenticated, isFirstTime, isLoading]);

  const handleLoginSuccess = () => {
    if (isFirstTime) {
      setCurrentStep('houseSetup');
    } else {
      setCurrentStep('main');
    }
  };

  const handleRegisterSuccess = () => {
    setCurrentStep('houseSetup');
  };

  const handleHouseSetupComplete = () => {
    setCurrentStep('deviceSetup');
  };

  const handleDeviceSetupComplete = () => {
    setCurrentStep('main');
  };

  const handleSkipSetup = () => {
    setCurrentStep('main');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        {/* You could add a loading spinner here */}
      </View>
    );
  }

  switch (currentStep) {
    case 'login':
      return (
        <LoginScreen
          onSwitchToRegister={() => setCurrentStep('register')}
          onSuccess={handleLoginSuccess}
        />
      );
    
    case 'register':
      return (
        <RegisterScreen
          onSwitchToLogin={() => setCurrentStep('login')}
          onSuccess={handleRegisterSuccess}
        />
      );
    
    case 'houseSetup':
      return (
        <HouseSetupWizard
          onComplete={handleHouseSetupComplete}
          onSkip={handleSkipSetup}
        />
      );
    
    case 'deviceSetup':
      return (
        <DeviceSetupScreen
          onComplete={handleDeviceSetupComplete}
          onSkip={handleSkipSetup}
        />
      );
    
    case 'main':
      return <>{children}</>;
    
    default:
      return <>{children}</>;
  }
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
