import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Switch,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated from "react-native-reanimated";
import { fadeIn } from "@/hooks/useEntering";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { StatusBadge } from "@/components/StatusBadge";
import { VoiceSettingsModal } from "@/components/VoiceSettingsModal";
import { NotificationSettings } from "@/components/NotificationSettings";
import { UserProfileModal } from "@/components/UserProfileModal";
import { useAuth } from "@/context/AuthContext";

const SETTING_SECTIONS = [
  {
    title: "User Profile",
    items: [
      { icon: "account", label: "Profile Settings", desc: "Manage your account information", toggle: false, color: "#3B82F6", initialValue: false },
    ],
  },
  {
    title: "AI Butler",
    items: [
      { icon: "brain", label: "Behavioral Learning", desc: "Butler learns your patterns", toggle: true, color: "#00C4B4", initialValue: true },
      { icon: "microphone-outline", label: "Voice Commands", desc: "Enable hands-free control", toggle: true, color: "#D4A843", initialValue: true },
      { icon: "lightbulb-on-outline", label: "Proactive Suggestions", desc: "Get context-aware suggestions", toggle: true, color: "#5B8DEF", initialValue: true },
      { icon: "chart-bell-curve-cumulative", label: "Usage Analytics", desc: "Track energy and device usage", toggle: true, color: "#4CAF7D", initialValue: true },
    ],
  },
  {
    title: "Automation",
    items: [
      { icon: "map-marker-radius-outline", label: "Geofencing", desc: "Auto-trigger on location", toggle: true, color: "#D4A843", initialValue: true },
      { icon: "clock-time-eight-outline", label: "Time-based Rules", desc: "Schedule device actions", toggle: true, color: "#9B59B6", initialValue: true },
      { icon: "weather-partly-cloudy", label: "Weather Integration", desc: "Adjust based on forecast", toggle: false, color: "#5B8DEF", initialValue: false },
    ],
  },
  {
    title: "Notifications",
    items: [
      { icon: "bell-outline", label: "Notification Settings", desc: "Advanced notification rules and history", toggle: false, color: "#00C4B4", initialValue: false },
    ],
  },
  {
    title: "Privacy & Security",
    items: [
      { icon: "eye-off-outline", label: "Privacy Mode", desc: "Pause all monitoring", toggle: false, color: "#E05252", initialValue: false },
      { icon: "lock-outline", label: "Data Encryption", desc: "End-to-end local encryption", toggle: true, color: "#4CAF7D", initialValue: true },
      { icon: "cloud-off-outline", label: "Local Processing Only", desc: "No cloud AI processing", toggle: false, color: "#5B8DEF", initialValue: false },
    ],
  },
];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [toggles, setToggles] = useState(() => {
    const initial: Record<string, boolean> = {};
    SETTING_SECTIONS.forEach((section) => {
      section.items.forEach((item) => {
        initial[`${section.title}-${item.label}`] = item.initialValue;
      });
    });
    return initial;
  });

  const [voiceSettingsVisible, setVoiceSettingsVisible] = useState(false);
  const [notificationSettingsVisible, setNotificationSettingsVisible] = useState(false);
  const [userProfileVisible, setUserProfileVisible] = useState(false);

  // Force TypeScript recompilation
  console.log('Settings recompiled');

  const handleToggle = (key: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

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
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
        <StatusBadge label="Butler Active" status="active" />
      </Animated.View>

      {/* AI Status Card */}
      <Animated.View
        entering={fadeIn(80)}
        style={[
          styles.aiStatusCard,
          { backgroundColor: colors.navy, borderColor: colors.gold + "30" },
        ]}
      >
        <View style={styles.aiStatusTop}>
          <View style={[styles.aiIconBg, { backgroundColor: colors.gold + "20" }]}>
            <MaterialCommunityIcons name="robot-outline" size={24} color={colors.gold} />
          </View>
          <View style={styles.aiStatusInfo}>
            <Text style={[styles.aiStatusTitle, { color: "#F4F1EB" }]}>Digital Butler AI</Text>
            <Text style={[styles.aiStatusVersion, { color: "#8A8070" }]}>v2.4.1 · Running</Text>
          </View>
          <StatusBadge label="Online" status="active" />
        </View>
        <View style={styles.aiStats}>
          {[
            { label: "Patterns Learned", value: "247" },
            { label: "Automations Run", value: "1,832" },
            { label: "Energy Saved", value: "18%" },
          ].map((stat, i) => (
            <View key={i} style={styles.aiStat}>
              <Text style={[styles.aiStatValue, { color: colors.gold }]}>{stat.value}</Text>
              <Text style={[styles.aiStatLabel, { color: "#8A8070" }]}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Settings Sections */}
      {SETTING_SECTIONS.map((section, si) => (
        <Animated.View key={section.title} entering={fadeIn(160 + si * 80)}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{section.title}</Text>
          <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {section.items.map((item, ii) => {
              const key = `${section.title}-${item.label}`;
              return (
                <View
                  key={item.label}
                  style={[
                    styles.settingRow,
                    {
                      borderBottomColor: colors.border,
                      borderBottomWidth: ii < section.items.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <View style={[styles.settingIconBg, { backgroundColor: item.color + "20" }]}>
                    <MaterialCommunityIcons name={item.icon as any} size={18} color={item.color} />
                  </View>
                  <View style={styles.settingInfo}>
                    <Text style={[styles.settingLabel, { color: colors.foreground }]}>{item.label}</Text>
                    <Text style={[styles.settingDesc, { color: colors.mutedForeground }]}>{item.desc}</Text>
                  </View>
                  {item.label === "Voice Commands" ? (
                    <TouchableOpacity
                      onPress={() => setVoiceSettingsVisible(true)}
                      style={[styles.voiceSettingsButton, { backgroundColor: colors.secondary }]}
                    >
                      <MaterialCommunityIcons name="cog" size={16} color={colors.primary} />
                      <Text style={[styles.voiceSettingsText, { color: colors.primary }]}>Configure</Text>
                    </TouchableOpacity>
                  ) : item.label === "Profile Settings" ? (
                    <TouchableOpacity
                      onPress={() => setUserProfileVisible(true)}
                      style={[styles.voiceSettingsButton, { backgroundColor: colors.secondary }]}
                    >
                      <MaterialCommunityIcons name="account" size={16} color={colors.primary} />
                      <Text style={[styles.voiceSettingsText, { color: colors.primary }]}>Manage</Text>
                    </TouchableOpacity>
                  ) : item.label === "Notification Settings" ? (
                    <TouchableOpacity
                      onPress={() => setNotificationSettingsVisible(true)}
                      style={[styles.voiceSettingsButton, { backgroundColor: colors.secondary }]}
                    >
                      <MaterialCommunityIcons name="cog" size={16} color={colors.primary} />
                      <Text style={[styles.voiceSettingsText, { color: colors.primary }]}>Configure</Text>
                    </TouchableOpacity>
                  ) : item.toggle && (
                    <Switch
                      value={toggles[key]}
                      onValueChange={() => handleToggle(key)}
                      trackColor={{ false: colors.muted, true: item.color + "70" }}
                      thumbColor={toggles[key] ? item.color : colors.mutedForeground}
                    />
                  )}
                </View>
              );
            })}
          </View>
        </Animated.View>
      ))}

      {/* About */}
      <Animated.View entering={fadeIn(600)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About</Text>
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            { label: "Version", value: "2.4.1" },
            { label: "Build", value: "20240414" },
            { label: "Devices Connected", value: "12" },
            { label: "Last Sync", value: "Just now" },
          ].map((item, i, arr) => (
            <View
              key={item.label}
              style={[
                styles.aboutRow,
                {
                  borderBottomColor: colors.border,
                  borderBottomWidth: i < arr.length - 1 ? 1 : 0,
                },
              ]}
            >
              <Text style={[styles.aboutLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
              <Text style={[styles.aboutValue, { color: colors.foreground }]}>{item.value}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Voice Settings Modal */}
      <VoiceSettingsModal
        visible={voiceSettingsVisible}
        onClose={() => setVoiceSettingsVisible(false)}
      />

      {/* User Profile Modal */}
      <UserProfileModal
        visible={userProfileVisible}
        onClose={() => setUserProfileVisible(false)}
      />

      {/* Notification Settings Modal */}
      <NotificationSettings
        visible={notificationSettingsVisible}
        onClose={() => setNotificationSettingsVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 0 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  aiStatusCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginBottom: 24,
    gap: 16,
  },
  aiStatusTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  aiIconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  aiStatusInfo: { flex: 1 },
  aiStatusTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  aiStatusVersion: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  aiStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "#232B42",
    paddingTop: 14,
  },
  aiStat: { alignItems: "center", gap: 3 },
  aiStatValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  aiStatLabel: { fontSize: 10, fontFamily: "Inter_400Regular", textAlign: "center" },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
    marginBottom: 10,
    marginTop: 4,
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  settingIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingInfo: { flex: 1, gap: 2 },
  settingLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  settingDesc: { fontSize: 11, fontFamily: "Inter_400Regular" },
  aboutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  aboutLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  aboutValue: { fontSize: 13, fontFamily: "Inter_500Medium" },
  voiceSettingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  voiceSettingsText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
});

