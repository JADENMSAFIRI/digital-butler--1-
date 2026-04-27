import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { useAuth, Device as AuthDevice } from "./AuthContext";

export type DeviceType = "light" | "climate" | "security" | "speaker" | "tv" | "lock" | "camera" | "other";

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  room: string;
  roomId: string;
  isOn: boolean;
  value?: number;
}

export interface Room {
  id: string;
  name: string;
  type: string;
  devices: Device[];
  temperature?: number;
}

export interface Automation {
  id: string;
  name: string;
  trigger: string;
  actions: string[];
  icon: string;
  isActive: boolean;
  category: "morning" | "evening" | "security" | "comfort" | "energy" | "custom";
  lastRun?: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  presence: "home" | "away" | "work" | "gym" | "school";
  preferences: string[];
  avatarIndex: number;
}

export type HomeMode = "home" | "away" | "sleep" | "vacation" | "party" | "focus";

interface HomeContextType {
  rooms: Room[];
  automations: Automation[];
  members: FamilyMember[];
  currentMode: HomeMode;
  activeUser: FamilyMember | null;
  insights: string[];
  allDevices: Device[];
  toggleDevice: (deviceId: string) => void;
  toggleAutomation: (automationId: string) => void;
  setMode: (mode: HomeMode) => void;
  setActiveUser: (member: FamilyMember) => void;
}

const defaultDevices: Device[] = [
  { id: "d1", name: "Living Room Lights", type: "light", room: "Living Room", roomId: "r1", isOn: true, value: 75 },
  { id: "d2", name: "Smart Thermostat", type: "climate", room: "Living Room", roomId: "r1", isOn: true, value: 22 },
  { id: "d3", name: "TV", type: "tv", room: "Living Room", roomId: "r1", isOn: false },
  { id: "d4", name: "Sonos Speaker", type: "speaker", room: "Living Room", roomId: "r1", isOn: true },
  { id: "d5", name: "Bedroom Lights", type: "light", room: "Bedroom", roomId: "r2", isOn: false, value: 30 },
  { id: "d6", name: "Bedroom AC", type: "climate", room: "Bedroom", roomId: "r2", isOn: false, value: 20 },
  { id: "d7", name: "Kitchen Lights", type: "light", room: "Kitchen", roomId: "r3", isOn: true, value: 100 },
  { id: "d8", name: "Coffee Maker", type: "other", room: "Kitchen", roomId: "r3", isOn: false },
  { id: "d9", name: "Front Door Lock", type: "lock", room: "Entry", roomId: "r4", isOn: true },
  { id: "d10", name: "Security Camera", type: "camera", room: "Entry", roomId: "r4", isOn: true },
  { id: "d11", name: "Office Lights", type: "light", room: "Office", roomId: "r5", isOn: true, value: 90 },
  { id: "d12", name: "Office Climate", type: "climate", room: "Office", roomId: "r5", isOn: true, value: 21 },
];

const defaultRooms: Room[] = [
  { id: "r1", name: "Living Room", type: "living", devices: defaultDevices.filter(d => d.roomId === "r1"), temperature: 22 },
  { id: "r2", name: "Bedroom", type: "bedroom", devices: defaultDevices.filter(d => d.roomId === "r2"), temperature: 20 },
  { id: "r3", name: "Kitchen", type: "kitchen", devices: defaultDevices.filter(d => d.roomId === "r3"), temperature: 23 },
  { id: "r4", name: "Entry", type: "garage", devices: defaultDevices.filter(d => d.roomId === "r4") },
  { id: "r5", name: "Office", type: "office", devices: defaultDevices.filter(d => d.roomId === "r5"), temperature: 21 },
];

const defaultAutomations: Automation[] = [
  { id: "a1", name: "Good Morning", trigger: "Weekdays at 7:00 AM", actions: ["Wake-up lights", "Coffee maker on", "Morning news"], icon: "morning", isActive: true, category: "morning", lastRun: "Today, 7:00 AM" },
  { id: "a2", name: "Bedtime Wind Down", trigger: "Every day at 10:30 PM", actions: ["Dim all lights", "Lock doors", "Set 19° climate"], icon: "bedtime", isActive: true, category: "evening", lastRun: "Yesterday, 10:30 PM" },
  { id: "a3", name: "Away Mode", trigger: "Last person leaves home", actions: ["Lights off", "Security on", "Eco climate"], icon: "away", isActive: true, category: "security", lastRun: "2 days ago" },
  { id: "a4", name: "Welcome Home", trigger: "First person arrives", actions: ["Entry lights", "Preferred climate", "Welcome scene"], icon: "arrival", isActive: true, category: "comfort", lastRun: "Today, 6:15 PM" },
  { id: "a5", name: "Movie Night", trigger: 'Voice: "Movie time"', actions: ["Dim to 20%", "TV on", "Soundbar on"], icon: "movie", isActive: false, category: "comfort" },
  { id: "a6", name: "Focus Mode", trigger: 'Voice: "Focus mode"', actions: ["Office lights 100%", "DND on", "White noise"], icon: "focus", isActive: true, category: "custom" },
  { id: "a7", name: "Eco Overnight", trigger: "Every day at 11 PM", actions: ["Reduce climate", "Standby devices off"], icon: "eco", isActive: true, category: "energy" },
  { id: "a8", name: "Security Check", trigger: "Every night at midnight", actions: ["Verify all locks", "Camera check"], icon: "security", isActive: true, category: "security" },
];

const defaultMembers: FamilyMember[] = [
  { id: "m1", name: "Alex Morgan", role: "Admin", presence: "home", preferences: ["22° climate", "Bright lights", "Jazz music"], avatarIndex: 0 },
  { id: "m2", name: "Sam Morgan", role: "Member", presence: "work", preferences: ["20° bedroom", "Dim office", "Focus mode"], avatarIndex: 1 },
  { id: "m3", name: "Jordan", role: "Guest", presence: "away", preferences: ["Neutral lights", "21° default"], avatarIndex: 2 },
];

const defaultInsights = [
  "Your heating runs 23% more on Tuesdays — likely due to your work-from-home pattern.",
  "Living room lights are on 4.2 hrs/day on average. Sunset dimming could save energy.",
  "Front door is unlocked most mornings before 8AM. Consider an auto-lock schedule.",
  "Sam usually arrives home at 6:15 PM. Welcome scene could be triggered 5 min earlier.",
  "Your home uses 18% less energy this week due to Eco Overnight automation.",
];

const HomeContext = createContext<HomeContextType | null>(null);

export function HomeProvider({ children }: { children: ReactNode }) {
  const { user, houseStructure, devices, updateDevice } = useAuth();
  const [rooms, setRooms] = useState<Room[]>(defaultRooms);
  const [automations, setAutomations] = useState<Automation[]>(defaultAutomations);
  const [members] = useState<FamilyMember[]>(defaultMembers);
  const [currentMode, setCurrentModeState] = useState<HomeMode>("home");
  const [activeUser, setActiveUserState] = useState<FamilyMember | null>(defaultMembers[0]);

  // Update rooms and devices when user data changes
  useEffect(() => {
    if (user && houseStructure && devices.length > 0) {
      // Convert user's rooms and devices to HomeContext format
      const userRooms: Room[] = houseStructure.rooms.map(room => ({
        id: room.id,
        name: room.name,
        type: room.type,
        devices: devices.filter((device: AuthDevice) => device.room === room.id).map((device: AuthDevice) => ({
          id: device.id,
          name: device.name,
          type: device.type as DeviceType,
          room: room.name, // Use room name for display
          roomId: room.id,
          isOn: device.status === 'online' ? device.properties.isOn || false : false,
          value: device.properties.value || 0
        })),
        temperature: room.temperature
      }));
      
      setRooms(userRooms.length > 0 ? userRooms : defaultRooms);
      
      // Update active user to current user
      setActiveUserState({
        id: user.id,
        name: user.name,
        role: "Admin",
        presence: "home",
        preferences: [`${houseStructure.temperature || 22}° climate`, "Smart lighting", "Voice control"],
        avatarIndex: 0
      });
    } else {
      // Reset to defaults when no user
      setRooms(defaultRooms);
      setActiveUserState(defaultMembers[0]);
    }
  }, [user, houseStructure, devices]);

  const allDevices = rooms.flatMap((r) => r.devices);

  const toggleDevice = useCallback(async (deviceId: string) => {
    // Find the device in AuthContext
    const authDevice = devices.find((d: AuthDevice) => d.id === deviceId);
    if (authDevice) {
      // Update AuthContext device
      const newIsOn = !authDevice.properties.isOn;
      await updateDevice(deviceId, {
        properties: {
          ...authDevice.properties,
          isOn: newIsOn,
        },
        isOn: newIsOn,
      });
    }

    // Update HomeContext local state
    setRooms((prev) =>
      prev.map((room) => ({
        ...room,
        devices: room.devices.map((device) =>
          device.id === deviceId ? { ...device, isOn: !device.isOn } : device
        ),
      }))
    );
  }, [devices, updateDevice]);

  const toggleAutomation = useCallback((automationId: string) => {
    setAutomations((prev) =>
      prev.map((a) =>
        a.id === automationId ? { ...a, isActive: !a.isActive } : a
      )
    );
  }, []);

  const setMode = useCallback((mode: HomeMode) => {
    setCurrentModeState(mode);
  }, []);

  const setActiveUser = useCallback((member: FamilyMember) => {
    setActiveUserState(member);
  }, []);

  return (
    <HomeContext.Provider
      value={{
        rooms,
        automations,
        members,
        currentMode,
        activeUser,
        insights: defaultInsights,
        allDevices,
        toggleDevice,
        toggleAutomation,
        setMode,
        setActiveUser,
      }}
    >
      {children}
    </HomeContext.Provider>
  );
}

export function useHome() {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error("useHome must be used within HomeProvider");
  return ctx;
}
