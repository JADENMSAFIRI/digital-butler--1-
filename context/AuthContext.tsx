import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// User interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  avatar?: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface Room {
  id: string;
  name: string;
  type: 'living_room' | 'bedroom' | 'kitchen' | 'bathroom' | 'office' | 'garage' | 'outdoor' | 'other';
  devices: string[]; // device IDs
  temperature?: number;
  icon: string;
  color: string;
}

export interface Device {
  id: string;
  name: string;
  type: 'light' | 'thermostat' | 'security_camera' | 'smart_lock' | 'speaker' | 'tv' | 'switch' | 'sensor' | 'other';
  room: string; // room ID
  status: 'online' | 'offline' | 'error';
  isOn: boolean;
  properties: Record<string, any>; // device-specific properties
  manufacturer?: string;
  model?: string;
}

export interface HouseStructure {
  id: string;
  name: string;
  address?: string;
  temperature?: number;
  rooms: Room[];
  devices: Device[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthData {
  user: User | null;
  houseStructure: HouseStructure | null;
  isAuthenticated: boolean;
  isFirstTime: boolean;
}

interface AuthContextType extends AuthData {
  devices: Device[];
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (userData: Omit<User, 'id' | 'createdAt' | 'lastLoginAt'> & { password: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  updateHouseStructure: (structure: Partial<HouseStructure>) => Promise<void>;
  addRoom: (room: Omit<Room, 'id' | 'devices'>) => Promise<void>;
  addDevice: (device: Omit<Device, 'id'>) => Promise<void>;
  updateDevice: (deviceId: string, updates: Partial<Device>) => Promise<void>;
  deleteDevice: (deviceId: string) => Promise<void>;
  deleteRoom: (roomId: string) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Storage keys
const STORAGE_KEYS = {
  USER: 'digital_butler_user',
  HOUSE_STRUCTURE: 'digital_butler_house',
  AUTH_STATE: 'digital_butler_auth',
  FIRST_TIME: 'digital_butler_first_time',
} as const;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authData, setAuthData] = useState<AuthData>({
    user: null,
    houseStructure: null,
    isAuthenticated: false,
    isFirstTime: true,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load stored data on app start
  useEffect(() => {
    loadStoredData();
  }, []);

  const loadStoredData = async () => {
    try {
      const [userStr, houseStr, authStr, firstTimeStr] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.HOUSE_STRUCTURE),
        AsyncStorage.getItem(STORAGE_KEYS.AUTH_STATE),
        AsyncStorage.getItem(STORAGE_KEYS.FIRST_TIME),
      ]);

      const user = userStr ? JSON.parse(userStr) : null;
      const houseStructure = houseStr ? JSON.parse(houseStr) : null;
      const isAuthenticated = authStr === 'true';
      const isFirstTime = firstTimeStr !== 'false';

      setAuthData({
        user,
        houseStructure,
        isAuthenticated,
        isFirstTime,
      });
    } catch (error) {
      console.error('Error loading stored data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveData = async (updates: Partial<AuthData>) => {
    const newAuthData = { ...authData, ...updates };
    setAuthData(newAuthData);

    try {
      await Promise.all([
        updates.user ? AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updates.user)) : Promise.resolve(),
        updates.houseStructure ? AsyncStorage.setItem(STORAGE_KEYS.HOUSE_STRUCTURE, JSON.stringify(updates.houseStructure)) : Promise.resolve(),
        updates.isAuthenticated !== undefined ? AsyncStorage.setItem(STORAGE_KEYS.AUTH_STATE, String(updates.isAuthenticated)) : Promise.resolve(),
        updates.isFirstTime !== undefined ? AsyncStorage.setItem(STORAGE_KEYS.FIRST_TIME, String(updates.isFirstTime)) : Promise.resolve(),
      ]);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // In a real app, this would be an API call
      // For demo purposes, we'll check against stored user data
      const userStr = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      
      if (!userStr) {
        return { success: false, error: 'No account found with this email' };
      }

      const storedUser: User = JSON.parse(userStr);
      
      if (storedUser.email !== email) {
        return { success: false, error: 'Invalid email or password' };
      }

      // Verify password
      if (storedUser.password !== password) {
        return { success: false, error: 'Invalid email or password' };
      }
      
      const updatedUser = {
        ...storedUser,
        lastLoginAt: new Date().toISOString(),
      };

      await saveData({
        user: updatedUser,
        isAuthenticated: true,
      });

      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed. Please try again.' };
    }
  };

  const register = async (userData: Omit<User, 'id' | 'createdAt' | 'lastLoginAt'> & { password: string }): Promise<{ success: boolean; error?: string }> => {
    try {
      // Check if user already exists
      const userStr = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      if (userStr) {
        const existingUser: User = JSON.parse(userStr);
        if (existingUser.email === userData.email) {
          return { success: false, error: 'An account with this email already exists' };
        }
      }

      // Create new user
      const newUser: User = {
        ...userData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };

      // Create empty house structure
      const newHouseStructure: HouseStructure = {
        id: Date.now().toString(),
        name: `${userData.name}'s Home`,
        rooms: [],
        devices: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await saveData({
        user: newUser,
        houseStructure: newHouseStructure,
        isAuthenticated: true,
        isFirstTime: true,
      });

      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'Registration failed. Please try again.' };
    }
  };

  const logout = async (): Promise<void> => {
    await saveData({
      isAuthenticated: false,
    });
  };

  const updateUser = async (userData: Partial<User>): Promise<void> => {
    if (!authData.user) return;

    const updatedUser = {
      ...authData.user,
      ...userData,
    };

    await saveData({ user: updatedUser });
  };

  const updateHouseStructure = async (updates: Partial<HouseStructure>): Promise<void> => {
    if (!authData.houseStructure) return;

    const updatedStructure = {
      ...authData.houseStructure,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await saveData({ houseStructure: updatedStructure });
  };

  const addRoom = async (roomData: Omit<Room, 'id' | 'devices'>): Promise<void> => {
    if (!authData.houseStructure) return;

    const newRoom: Room = {
      ...roomData,
      id: Date.now().toString(),
      devices: [],
    };

    const updatedStructure = {
      ...authData.houseStructure,
      rooms: [...authData.houseStructure.rooms, newRoom],
      updatedAt: new Date().toISOString(),
    };

    await saveData({ houseStructure: updatedStructure });
  };

  const addDevice = async (deviceData: Omit<Device, 'id'>): Promise<void> => {
    if (!authData.houseStructure) return;

    const newDevice: Device = {
      ...deviceData,
      id: Date.now().toString(),
      status: 'online',
      isOn: false,
      properties: {
        isOn: false,
        value: deviceData.type === 'thermostat' ? 22 : deviceData.type === 'light' ? 100 : 0,
        brightness: deviceData.type === 'light' ? 100 : undefined,
        temperature: deviceData.type === 'thermostat' ? 22 : undefined,
      },
    };

    // Add device to house structure
    const updatedStructure = {
      ...authData.houseStructure,
      devices: [...authData.houseStructure.devices, newDevice],
      updatedAt: new Date().toISOString(),
    };

    // Add device ID to room
    const updatedRooms = authData.houseStructure.rooms.map(room =>
      room.id === deviceData.room
        ? { ...room, devices: [...room.devices, newDevice.id] }
        : room
    );

    updatedStructure.rooms = updatedRooms;

    await saveData({ houseStructure: updatedStructure });
  };

  const updateDevice = async (deviceId: string, updates: Partial<Device>): Promise<void> => {
    if (!authData.houseStructure) return;

    const updatedDevices = authData.houseStructure.devices.map(device =>
      device.id === deviceId ? { ...device, ...updates } : device
    );

    const updatedStructure = {
      ...authData.houseStructure,
      devices: updatedDevices,
      updatedAt: new Date().toISOString(),
    };

    await saveData({ houseStructure: updatedStructure });
  };

  const deleteDevice = async (deviceId: string): Promise<void> => {
    if (!authData.houseStructure) return;

    // Remove device from house structure
    const updatedDevices = authData.houseStructure.devices.filter(device => device.id !== deviceId);

    // Remove device ID from all rooms
    const updatedRooms = authData.houseStructure.rooms.map(room => ({
      ...room,
      devices: room.devices.filter(id => id !== deviceId),
    }));

    const updatedStructure = {
      ...authData.houseStructure,
      devices: updatedDevices,
      rooms: updatedRooms,
      updatedAt: new Date().toISOString(),
    };

    await saveData({ houseStructure: updatedStructure });
  };

  const deleteRoom = async (roomId: string): Promise<void> => {
    if (!authData.houseStructure) return;

    // Remove room from house structure
    const updatedRooms = authData.houseStructure.rooms.filter(room => room.id !== roomId);

    // Remove all devices in this room
    const room = authData.houseStructure.rooms.find(r => r.id === roomId);
    const deviceIdsToRemove = room?.devices || [];
    const updatedDevices = authData.houseStructure.devices.filter(device => !deviceIdsToRemove.includes(device.id));

    const updatedStructure = {
      ...authData.houseStructure,
      rooms: updatedRooms,
      devices: updatedDevices,
      updatedAt: new Date().toISOString(),
    };

    await saveData({ houseStructure: updatedStructure });
  };

  const completeOnboarding = async (): Promise<void> => {
    await saveData({ isFirstTime: false });
  };

  const value: AuthContextType = {
    ...authData,
    devices: authData.houseStructure?.devices || [],
    login,
    register,
    logout,
    updateUser,
    updateHouseStructure,
    addRoom,
    addDevice,
    updateDevice,
    deleteDevice,
    deleteRoom,
    completeOnboarding,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
