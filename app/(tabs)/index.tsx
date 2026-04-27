import React, { useCallback } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated from "react-native-reanimated";
import { fadeIn } from "@/hooks/useEntering";
import { useColors } from "@/hooks/useColors";
import { useHome, HomeMode } from "@/context/HomeContext";
import { useAuth } from "@/context/AuthContext";
import { QuickAction } from "@/components/QuickAction";
import { InsightCard } from "@/components/InsightCard";
import { DeviceCard } from "@/components/DeviceCard";
import { StatusBadge } from "@/components/StatusBadge";
import { VoiceControlButton } from "@/components/VoiceControlButton";
import { VoiceCommandHistory } from "@/components/VoiceCommandHistory";

const MODES: { id: HomeMode; label: string; icon: string; color: string }[] = [
  { id: "home", label: "Home", icon: "home-outline", color: "#D4A843" },
  { id: "away", label: "Away", icon: "map-marker-outline", color: "#5B8DEF" },
  { id: "sleep", label: "Sleep", icon: "weather-night", color: "#9B59B6" },
  { id: "focus", label: "Focus", icon: "brain", color: "#00C4B4" },
  { id: "vacation", label: "Vacation", icon: "airplane", color: "#4CAF7D" },
  { id: "party", label: "Party", icon: "party-popper", color: "#E05252" },
];

export default function HomeScreen() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const {
    allDevices,
    rooms,
    automations,
    currentMode,
    activeUser,
    insights,
    setMode,
    toggleDevice,
  } = useHome();

  // Quick action handlers
  const handleAllLightsOff = useCallback(() => {
    const lightDevices = allDevices.filter(d => d.type === 'light' && d.isOn);
    lightDevices.forEach(device => toggleDevice(device.id));
  }, [allDevices, toggleDevice]);

  const handleLockAllDoors = useCallback(() => {
    const lockDevices = allDevices.filter(d => d.type === 'lock');
    lockDevices.forEach(device => {
      if (!device.isOn) toggleDevice(device.id); // Turn on (lock) all doors
    });
  }, [allDevices, toggleDevice]);

  const handleEcoMode = useCallback(() => {
    // Turn off non-essential devices
    const nonEssential = allDevices.filter(d => 
      d.type !== 'security' && d.type !== 'lock' && d.isOn
    );
    nonEssential.forEach(device => toggleDevice(device.id));
  }, [allDevices, toggleDevice]);

  const handleMovieScene = useCallback(() => {
    // Dim lights, turn on TV and speakers
    const lights = allDevices.filter(d => d.type === 'light');
    const tv = allDevices.find(d => d.type === 'tv');
    const speakers = allDevices.filter(d => d.type === 'speaker');
    
    // Turn off all lights first
    lights.forEach(light => toggleDevice(light.id));
    
    // Turn on TV and speakers
    setTimeout(() => {
      if (tv && !tv.isOn) toggleDevice(tv.id);
      speakers.forEach(speaker => {
        if (!speaker.isOn) toggleDevice(speaker.id);
      });
    }, 500);
    
    // Turn on some lights at low brightness
    setTimeout(() => {
      const livingRoomLights = lights.filter(d => d.room === 'Living Room').slice(0, 2);
      livingRoomLights.forEach(light => toggleDevice(light.id));
    }, 1000);
  }, [allDevices, toggleDevice]);

  const handleSecurityOn = useCallback(() => {
    // Turn on all security devices
    const securityDevices = allDevices.filter(d => d.type === 'security' || d.type === 'camera' || d.type === 'lock');
    securityDevices.forEach(device => {
      if (!device.isOn) toggleDevice(device.id);
    });
  }, [allDevices, toggleDevice]);

  const handleNightMode = useCallback(() => {
    // Turn off most devices, keep essential security on
    const nonEssential = allDevices.filter(d => 
      d.type !== 'security' && d.type !== 'lock' && d.type !== 'camera' && d.isOn
    );
    nonEssential.forEach(device => toggleDevice(device.id));
    
    // Set sleep mode
    setMode('sleep');
  }, [allDevices, toggleDevice, setMode]);

  const activeDevices = allDevices.filter((d) => d.isOn).length;
  const activeAutomations = automations.filter((a) => a.isActive).length;

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const currentModeConfig = MODES.find((m) => m.id === currentMode) || MODES[0];

  const handleModeSelect = useCallback((mode: HomeMode) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMode(mode);
  }, [setMode]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 16, paddingBottom: Platform.OS === "web" ? 34 : 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <Animated.View entering={fadeIn(0)} style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {getGreeting()}, {user?.name.split(" ")[0] || activeUser?.name.split(" ")[0] || "Alex"}
          </Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Digital Butler</Text>
        </View>
        <View style={styles.headerRight}>
          <StatusBadge label={currentModeConfig.label} status="active" />
          <VoiceControlButton size={40} />
        </View>
      </Animated.View>

      {/* Stats Row */}
      <Animated.View entering={fadeIn(80)} style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <MaterialCommunityIcons name="lightning-bolt" size={18} color={colors.gold} />
          <Text style={[styles.statNum, { color: colors.foreground }]}>{activeDevices}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Devices On</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <MaterialCommunityIcons name="cog-sync-outline" size={18} color={colors.teal} />
          <Text style={[styles.statNum, { color: colors.foreground }]}>{activeAutomations}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Automations</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <MaterialCommunityIcons name="home-heart" size={18} color="#4CAF7D" />
          <Text style={[styles.statNum, { color: colors.foreground }]}>{rooms.length}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Rooms</Text>
        </View>
      </Animated.View>

      {/* Mode Selector */}
      <Animated.View entering={fadeIn(150)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Home Mode</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modesScroll}>
          <View style={styles.modesRow}>
            {MODES.map((mode) => {
              const isActive = currentMode === mode.id;
              return (
                <TouchableOpacity
                  key={mode.id}
                  onPress={() => handleModeSelect(mode.id)}
                  style={[
                    styles.modeChip,
                    {
                      backgroundColor: isActive ? mode.color + "25" : colors.card,
                      borderColor: isActive ? mode.color + "60" : colors.border,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={mode.icon as any}
                    size={16}
                    color={isActive ? mode.color : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.modeLabel,
                      { color: isActive ? mode.color : colors.mutedForeground },
                    ]}
                  >
                    {mode.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </Animated.View>

      {/* Voice Command History */}
      <Animated.View entering={fadeIn(290)}>
        <VoiceCommandHistory />
      </Animated.View>

      {/* Quick Actions */}
      <Animated.View entering={fadeIn(220)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickActionsScroll}>
          <View style={styles.quickActionsRow}>
            <QuickAction label="All Lights Off" icon="lightbulb-off-outline" color={colors.gold} onPress={handleAllLightsOff} />
            <QuickAction label="Lock All Doors" icon="lock-outline" color={colors.teal} onPress={handleLockAllDoors} />
            <QuickAction label="Eco Mode" icon="leaf" color="#4CAF7D" onPress={handleEcoMode} />
            <QuickAction label="Movie Scene" icon="movie-play-outline" color="#9B59B6" onPress={handleMovieScene} />
            <QuickAction label="Security On" icon="shield-check-outline" color="#5B8DEF" onPress={handleSecurityOn} />
            <QuickAction label="Night Mode" icon="weather-night" color="#E05252" onPress={handleNightMode} />
          </View>
        </ScrollView>
      </Animated.View>

      {/* Active Devices */}
      <Animated.View entering={fadeIn(300)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Active Devices</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.devicesRow}>
            {allDevices
              .filter((d) => d.isOn)
              .slice(0, 8)
              .map((device) => (
                <DeviceCard key={device.id} device={device} onToggle={toggleDevice} />
              ))}
          </View>
        </ScrollView>
      </Animated.View>

      {/* AI Insights */}
      <Animated.View entering={fadeIn(380)}>
        <View style={styles.insightHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Butler Insights</Text>
          <MaterialCommunityIcons name="brain" size={16} color={colors.teal} />
        </View>
        {insights.slice(0, 3).map((insight, i) => (
          <InsightCard
            key={i}
            icon={["lightbulb-on-outline", "chart-line", "shield-alert-outline"][i % 3]}
            title={["Energy Pattern", "Usage Insight", "Security Tip"][i % 3]}
            description={insight}
            accentColor={[colors.gold, colors.teal, "#5B8DEF"][i % 3]}
          />
        ))}
      </Animated.View>
    </ScrollView>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 0 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 4,
  },
  greeting: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
  },
  statNum: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  modesScroll: { marginBottom: 24 },
  modesRow: { flexDirection: "row", gap: 8 },
  modeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1,
  },
  modeLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  quickActionsScroll: { marginBottom: 24 },
  quickActionsRow: { flexDirection: "row", gap: 12 },
  devicesRow: { flexDirection: "row", gap: 10, paddingBottom: 8, marginBottom: 16 },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
});
