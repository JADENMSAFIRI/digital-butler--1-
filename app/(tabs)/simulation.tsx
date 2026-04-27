import React, { useCallback, useState } from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolateColor,
} from "react-native-reanimated";
import { MaterialCommunityIcons, Ionicons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useHome } from "@/context/HomeContext";
import { useAuth } from "@/context/AuthContext";
import { Device } from "@/context/HomeContext";
import { fadeIn } from "@/hooks/useEntering";
import { QuickAddDeviceModal } from "@/components/QuickAddDeviceModal";
import { QuickAddRoomModal } from "@/components/QuickAddRoomModal";
import { HelpDesk } from "@/components/HelpDesk";
import { StatusBadge } from "@/components/StatusBadge";
import { VoiceControlButton } from "@/components/VoiceControlButton";

const { width: SCREEN_W } = Dimensions.get("window");
const PLAN_PADDING = 16;
const PLAN_W = SCREEN_W - PLAN_PADDING * 2;

// ─── Device icon helper ──────────────────────────────────────────────────────

function deviceIcon(d: Device) {
  switch (d.type) {
    case "light":   return { lib: "ion",  name: d.isOn ? "bulb"         : "bulb-outline" };
    case "climate": return { lib: "mci",  name: "thermometer" };
    case "tv":      return { lib: "mci",  name: d.isOn ? "television"   : "television-off" };
    case "speaker": return { lib: "mci",  name: d.isOn ? "speaker"      : "speaker-off" };
    case "lock":    return { lib: "ion",  name: d.isOn ? "lock-closed"  : "lock-open" };
    case "camera":  return { lib: "fea",  name: "camera" };
    default:        return { lib: "fea",  name: "cpu" };
  }
}

function DeviceIcon({
  name,
  lib,
  size,
  color,
}: {
  name: string;
  lib: string;
  size: number;
  color: string;
}) {
  if (lib === "mci") return <MaterialCommunityIcons name={name as any} size={size} color={color} />;
  if (lib === "fea") return <Feather name={name as any} size={size} color={color} />;
  return <Ionicons name={name as any} size={size} color={color} />;
}

// ─── Animated Room Panel ─────────────────────────────────────────────────────

interface RoomPanelProps {
  roomId: string;
  name: string;
  devices: Device[];
  onToggle: (id: string) => void;
  onAddDevice?: (roomId: string, roomName: string) => void;
  style?: object;
  tall?: boolean;
}

function RoomPanel({ roomId, name, devices, onToggle, onAddDevice, style, tall }: RoomPanelProps) {
  const colors = useColors();

  const lights = devices.filter((d) => d.type === "light");
  const tv     = devices.find((d) => d.type === "tv");
  const lock   = devices.find((d) => d.type === "lock");
  const camera = devices.find((d) => d.type === "camera");
  const climate = devices.find((d) => d.type === "climate");
  const speaker = devices.find((d) => d.type === "speaker");

  const anyLightOn = lights.some((l) => l.isOn);
  const avgBrightness = lights.length
    ? lights.filter((l) => l.isOn).reduce((s, l) => s + (l.value ?? 100), 0) /
      Math.max(lights.filter((l) => l.isOn).length, 1)
    : 0;

  const glowProgress = useSharedValue(anyLightOn ? 1 : 0);

  React.useEffect(() => {
    glowProgress.value = withTiming(anyLightOn ? 1 : 0, { duration: 500 });
  }, [anyLightOn]);

  const roomBgStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      glowProgress.value,
      [0, 1],
      ["#0D1120", `rgba(212,168,67,${0.08 + (avgBrightness / 100) * 0.18})`]
    ),
  }));

  const handleToggle = useCallback(
    (id: string) => {
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onToggle(id);
    },
    [onToggle]
  );

  const handleAddDevice = useCallback(() => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onAddDevice?.(roomId, name);
  }, [onAddDevice, roomId, name]);

  return (
    <Animated.View style={[styles.roomPanel, roomBgStyle, style]}>
      {/* Room label */}
      <Text style={[styles.roomLabel, { color: anyLightOn ? "#D4A843" : "#4A5568" }]}>
        {name}
      </Text>

      {/* TV effect */}
      {tv && (
        <Animated.View
          style={[
            styles.tvScreen,
            {
              backgroundColor: tv.isOn ? "#1A3A6B" : "#111827",
              borderColor: tv.isOn ? "#3B82F6" : "#1F2937",
              shadowColor: tv.isOn ? "#3B82F6" : "transparent",
              shadowOpacity: tv.isOn ? 0.8 : 0,
              shadowRadius: tv.isOn ? 12 : 0,
              elevation: tv.isOn ? 8 : 0,
            },
          ]}
        >
          {tv.isOn && (
            <MaterialCommunityIcons name="television-play" size={16} color="#60A5FA" />
          )}
        </Animated.View>
      )}

      {/* Light glow blobs */}
      {lights.map((light, i) => (
        <Animated.View
          key={light.id}
          style={[
            styles.lightBlob,
            {
              opacity: light.isOn ? (light.value ?? 100) / 100 : 0,
              backgroundColor: "#FCD34D",
              left: `${20 + i * 30}%` as any,
              top: tall ? "35%" : "30%",
            },
          ]}
        />
      ))}

      {/* Device tap buttons */}
      <View style={styles.deviceRow}>
        {devices.map((d) => {
          const { lib, name: iconName } = deviceIcon(d);
          const accent =
            d.type === "light"   ? "#FCD34D"
            : d.type === "tv"    ? "#60A5FA"
            : d.type === "lock"  ? (d.isOn ? "#EF4444" : "#34D399")
            : d.type === "camera"? (d.isOn ? "#EF4444" : "#6B7280")
            : d.type === "speaker"? "#A78BFA"
            : d.type === "climate"? "#60A5FA"
            : "#6B7280";

          return (
            <TouchableOpacity
              key={d.id}
              onPress={() => handleToggle(d.id)}
              style={[
                styles.deviceBtn,
                {
                  backgroundColor: d.isOn ? accent + "25" : "#1F2937",
                  borderColor: d.isOn ? accent + "80" : "#374151",
                },
              ]}
            >
              <DeviceIcon
                lib={lib}
                name={iconName}
                size={14}
                color={d.isOn ? accent : "#6B7280"}
              />
              {d.type === "climate" && (
                <Text style={{ color: "#60A5FA", fontSize: 8, marginTop: 1 }}>
                  {d.value}°
                </Text>
              )}
              {d.type === "light" && d.isOn && (
                <Text style={{ color: "#FCD34D", fontSize: 8, marginTop: 1 }}>
                  {d.value}%
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
        
        {/* Add Device Button */}
        {onAddDevice && (
          <TouchableOpacity
            onPress={handleAddDevice}
            style={[
              styles.deviceBtn,
              {
                backgroundColor: colors.primary + "20",
                borderColor: colors.primary + "50",
                borderStyle: "dashed",
              },
            ]}
          >
            <MaterialCommunityIcons
              name="plus"
              size={14}
              color={colors.primary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Camera active dot */}
      {camera?.isOn && (
        <View style={styles.cameraDot} />
      )}

      {/* Lock badge */}
      {lock && (
        <View
          style={[
            styles.lockBadge,
            { backgroundColor: lock.isOn ? "#EF444420" : "#34D39920" },
          ]}
        >
          <Ionicons
            name={lock.isOn ? "lock-closed" : "lock-open"}
            size={10}
            color={lock.isOn ? "#EF4444" : "#34D399"}
          />
        </View>
      )}
    </Animated.View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function SimulationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rooms, toggleDevice, allDevices, currentMode } = useHome();
  const { addDevice, addRoom } = useAuth();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<{ id: string; name: string } | null>(null);
  const [roomModalVisible, setRoomModalVisible] = useState(false);
  const [helpDeskVisible, setHelpDeskVisible] = useState(false);

  const roomMap = Object.fromEntries(rooms.map((r) => [r.id, r]));

  const modeColor =
    currentMode === "away"    ? "#5B8DEF"
    : currentMode === "sleep" ? "#9B59B6"
    : currentMode === "focus" ? "#00C4B4"
    : "#D4A843";

  const activeDeviceCount = allDevices.filter((d) => d.isOn).length;

  const currentModeConfig = {
    id: currentMode,
    label: currentMode.charAt(0).toUpperCase() + currentMode.slice(1),
    icon: "home-outline",
    color: modeColor,
  };

  const handleShowAddDevice = useCallback((roomId: string, roomName: string) => {
    setSelectedRoom({ id: roomId, name: roomName });
    setModalVisible(true);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, []);

  const handleAddDevice = useCallback(async (deviceType: string, deviceName: string) => {
    if (!selectedRoom) return;

    const defaultDevice = {
      type: deviceType as any,
      name: deviceName,
      room: selectedRoom.id,
      manufacturer: 'Smart Home',
      model: deviceType === 'light' ? 'LED Bulb' : 
              deviceType === 'speaker' ? 'Wireless Speaker' : 
              deviceType === 'thermostat' ? 'Smart Thermostat' :
              deviceType === 'security_camera' ? 'Security Camera' :
              deviceType === 'smart_lock' ? 'Smart Lock' :
              deviceType === 'tv' ? 'Smart TV' :
              deviceType === 'switch' ? 'Smart Switch' :
              deviceType === 'sensor' ? 'Smart Sensor' : 'Smart Device',
      status: 'online' as const,
      isOn: false,
      properties: {
        isOn: false,
        value: deviceType === 'light' ? 100 : 
               deviceType === 'thermostat' ? 22 : 
               deviceType === 'speaker' ? 50 : 0,
        brightness: deviceType === 'light' ? 100 : undefined,
        temperature: deviceType === 'thermostat' ? 22 : undefined,
        volume: deviceType === 'speaker' ? 50 : undefined,
      },
    };

    try {
      await addDevice(defaultDevice);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      // Show success message
      Alert.alert(
        'Device Added',
        `${deviceName} has been added to ${selectedRoom.name}!`,
        [{ text: 'OK', style: 'default' }]
      );
      
      // Close modal and reset
      setModalVisible(false);
      setSelectedRoom(null);
    } catch (error) {
      console.error('Failed to add device:', error);
      Alert.alert(
        'Error',
        'Failed to add device. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    }
  }, [addDevice, selectedRoom]);

  const handleAddRoom = useCallback(async (roomName: string, roomType: string) => {
    try {
      await addRoom({
        name: roomName,
        type: roomType as any,
      });
      
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      Alert.alert(
        'Room Added',
        `${roomName} has been added to your home!`,
        [{ text: 'OK', style: 'default' }]
      );
      
      setRoomModalVisible(false);
    } catch (error) {
      console.error('Failed to add room:', error);
      Alert.alert(
        'Error',
        'Failed to add room. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    }
  }, [addRoom]);

  const halfW = (PLAN_W - 8) / 2;
  const topH  = 130;
  const midH  = 150;
  const botH  = 120;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: topPadding + 16,
        paddingBottom: Platform.OS === "web" ? 34 : 100,
        paddingHorizontal: PLAN_PADDING,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <Animated.View entering={fadeIn(0)} style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>House Simulation</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Tap devices to toggle · {activeDeviceCount} active
          </Text>
        </View>
        <View style={[styles.modeBadge, { backgroundColor: modeColor + "20", borderColor: modeColor + "50" }]}>
          <View style={[styles.modeDot, { backgroundColor: modeColor }]} />
          <Text style={[styles.modeText, { color: modeColor }]}>
            {currentMode.charAt(0).toUpperCase() + currentMode.slice(1)}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.helpButton, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => setHelpDeskVisible(true)}
        >
          <MaterialCommunityIcons name="help-circle-outline" size={20} color={colors.primary} />
        </TouchableOpacity>
      </Animated.View>

      {/* Legend */}
      <Animated.View entering={fadeIn(60)} style={[styles.legend, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {[
          { color: "#FCD34D", label: "Light" },
          { color: "#60A5FA", label: "TV/Climate" },
          { color: "#34D399", label: "Unlocked" },
          { color: "#EF4444", label: "Locked/Cam" },
        ].map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>{item.label}</Text>
          </View>
        ))}
      </Animated.View>

      {/* Add Room Button */}
      <Animated.View entering={fadeIn(60)} style={styles.addButtonContainer}>
        <TouchableOpacity
          style={[styles.addRoomButton, { backgroundColor: colors.primary }]}
          onPress={() => setRoomModalVisible(true)}
        >
          <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" />
          <Text style={[styles.addRoomButtonText, { color: '#FFFFFF' }]}>
            Add Room
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Floor Plan */}
      <Animated.View entering={fadeIn(120)} style={[styles.floorPlan, { borderColor: "#1F2937" }]}>

        {/* Roof label */}
        <View style={styles.roofBar}>
          <MaterialCommunityIcons name="home-roof" size={14} color="#4A5568" />
          <Text style={styles.roofText}>DIGITAL BUTLER HOME</Text>
        </View>

        {/* Dynamic Room Layout */}
        {rooms.map((room, index) => {
          // Simple layout: 2 rooms per row
          const isFirstInRow = index % 2 === 0;
          const roomWidth = rooms.length === 1 ? PLAN_W : halfW;
          const roomHeight = index < 2 ? topH : index < 4 ? midH : botH;
          
          return (
            <React.Fragment key={room.id}>
              {!isFirstInRow && index > 0 && <View style={styles.wallV} />}
              {index % 2 === 0 && index > 0 && <View style={styles.wallH} />}
              
              <RoomPanel
                roomId={room.id}
                name={room.name}
                devices={room.devices}
                onToggle={toggleDevice}
                onAddDevice={handleShowAddDevice}
                style={{ 
                  width: roomWidth, 
                  height: roomHeight,
                  marginBottom: index % 2 === 1 && index < rooms.length - 1 ? 4 : 0
                }}
              />
            </React.Fragment>
          );
        })}
      </Animated.View>

      {/* Quick device list */}
      <Animated.View entering={fadeIn(200)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>All Devices</Text>
        <View style={[styles.deviceList, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {allDevices.map((d, i) => {
            const { lib, name: iconName } = deviceIcon(d);
            const accent =
              d.type === "light"   ? "#FCD34D"
              : d.type === "tv"    ? "#60A5FA"
              : d.type === "lock"  ? (d.isOn ? "#EF4444" : "#34D399")
              : d.type === "camera"? (d.isOn ? "#EF4444" : "#6B7280")
              : d.type === "speaker"? "#A78BFA"
              : d.type === "climate"? "#60A5FA"
              : "#6B7280";

            return (
              <TouchableOpacity
                key={d.id}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleDevice(d.id);
                }}
                style={[
                  styles.listRow,
                  {
                    borderBottomColor: colors.border,
                    borderBottomWidth: i < allDevices.length - 1 ? 1 : 0,
                  },
                ]}
              >
                <View style={[styles.listIcon, { backgroundColor: d.isOn ? accent + "20" : colors.muted }]}>
                  <DeviceIcon lib={lib} name={iconName} size={16} color={d.isOn ? accent : colors.mutedForeground} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.listName, { color: colors.foreground }]}>{d.name}</Text>
                  <Text style={[styles.listRoom, { color: colors.mutedForeground }]}>{d.room}</Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: d.isOn ? accent + "20" : colors.muted }]}>
                  <Text style={[styles.statusText, { color: d.isOn ? accent : colors.mutedForeground }]}>
                    {d.isOn ? "ON" : "OFF"}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </Animated.View>

      {/* Quick Add Device Modal */}
      <QuickAddDeviceModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setSelectedRoom(null);
        }}
        onAddDevice={handleAddDevice}
        roomName={selectedRoom?.name || ''}
        roomId={selectedRoom?.id || ''}
      />

      {/* Quick Add Room Modal */}
      <QuickAddRoomModal
        visible={roomModalVisible}
        onClose={() => setRoomModalVisible(false)}
        onAddRoom={handleAddRoom}
      />

      {/* Help Desk Modal */}
      <HelpDesk
        visible={helpDeskVisible}
        onClose={() => setHelpDeskVisible(false)}
      />
    </ScrollView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  subtitle: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },

  modeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  modeDot: { width: 6, height: 6, borderRadius: 3 },
  modeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  helpButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  legend: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  addButtonContainer: {
    marginBottom: 16,
  },
  addRoomButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  addRoomButtonText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  floorPlan: {
    borderWidth: 2,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#080D1A",
    marginBottom: 20,
    padding: 4,
    gap: 0,
  },

  roofBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 6,
  },
  roofText: {
    color: "#374151",
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    letterSpacing: 1.5,
  },

  row: { flexDirection: "row" },

  wallH: { height: 4, backgroundColor: "#1F2937" },
  wallV: { width: 4, backgroundColor: "#1F2937" },

  roomPanel: {
    overflow: "hidden",
    position: "relative",
    padding: 8,
    justifyContent: "space-between",
  },

  roomLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  lightBlob: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
  },

  tvScreen: {
    position: "absolute",
    right: 10,
    top: 24,
    width: 44,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 0 },
  },

  deviceRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
  },
  deviceBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  cameraDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },

  lockBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
    marginBottom: 10,
  },

  deviceList: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 20,
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 12,
  },
  listIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  listName: { fontSize: 13, fontFamily: "Inter_500Medium" },
  listRoom: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
});
