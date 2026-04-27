import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated from "react-native-reanimated";
import { fadeIn } from "@/hooks/useEntering";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useHome } from "@/context/HomeContext";
import { MemberCard } from "@/components/MemberCard";
import { StatusBadge } from "@/components/StatusBadge";

export default function FamilyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { members, activeUser, setActiveUser } = useHome();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const homeMembers = members.filter((m) => m.presence === "home");
  const awayMembers = members.filter((m) => m.presence !== "home");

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
          <Text style={[styles.title, { color: colors.foreground }]}>Family</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {homeMembers.length} home · {awayMembers.length} away
          </Text>
        </View>
      </Animated.View>

      {/* Presence Map */}
      <Animated.View
        entering={fadeIn(80)}
        style={[
          styles.presenceCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.presenceHeader}>
          <MaterialCommunityIcons name="map-marker-multiple-outline" size={18} color={colors.gold} />
          <Text style={[styles.presenceTitle, { color: colors.foreground }]}>Presence Overview</Text>
        </View>
        <View style={styles.presenceGrid}>
          {members.map((member, i) => {
            const avatarColors = ["#D4A843", "#00C4B4", "#5B8DEF", "#E05252", "#4CAF7D"];
            const avatarColor = avatarColors[member.avatarIndex % avatarColors.length];
            const initials = member.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
            const isHome = member.presence === "home";

            return (
              <View key={member.id} style={styles.presenceItem}>
                <View
                  style={[
                    styles.presenceAvatar,
                    { backgroundColor: avatarColor + "25", borderColor: isHome ? avatarColor : colors.border },
                  ]}
                >
                  <Text style={[styles.presenceInitials, { color: avatarColor }]}>{initials}</Text>
                  <View
                    style={[
                      styles.presenceDot,
                      { backgroundColor: isHome ? "#4CAF7D" : colors.mutedForeground },
                    ]}
                  />
                </View>
                <Text style={[styles.presenceName, { color: colors.foreground }]} numberOfLines={1}>
                  {member.name.split(" ")[0]}
                </Text>
                <Text style={[styles.presenceLocation, { color: colors.mutedForeground }]}>
                  {member.presence}
                </Text>
              </View>
            );
          })}
        </View>
      </Animated.View>

      {/* Active Profile */}
      <Animated.View entering={fadeIn(160)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Active Profile</Text>
        <View
          style={[
            styles.activeProfileCard,
            { backgroundColor: colors.gold + "15", borderColor: colors.gold + "40" },
          ]}
        >
          <MaterialCommunityIcons name="account-check-outline" size={20} color={colors.gold} />
          <View style={styles.activeProfileInfo}>
            <Text style={[styles.activeProfileName, { color: colors.foreground }]}>
              {activeUser?.name || "None"}
            </Text>
            <Text style={[styles.activeProfileRole, { color: colors.mutedForeground }]}>
              Butler is personalizing for {activeUser?.name.split(" ")[0]}
            </Text>
          </View>
          <StatusBadge label="Active" status="active" />
        </View>
      </Animated.View>

      {/* All Members */}
      <Animated.View entering={fadeIn(240)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Household Members</Text>
        {members.map((member) => (
          <MemberCard
            key={member.id}
            member={member}
            onPress={(m) => setActiveUser(m)}
          />
        ))}
      </Animated.View>

      {/* Personalization Settings */}
      <Animated.View entering={fadeIn(320)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Personalization</Text>
        {[
          { icon: "weather-sunny", label: "Auto-detect arrival", desc: "Adjust scene when user arrives home", color: colors.gold },
          { icon: "face-recognition", label: "Facial recognition", desc: "Identify members from cameras", color: colors.teal },
          { icon: "phone-settings-outline", label: "Device tracking", desc: "Use phone location for presence", color: "#5B8DEF" },
          { icon: "heart-pulse", label: "Routine learning", desc: "Butler learns daily habits over time", color: "#E05252" },
        ].map((item, i) => (
          <View
            key={i}
            style={[
              styles.settingRow,
              { borderBottomColor: colors.border },
            ]}
          >
            <View style={[styles.settingIconBg, { backgroundColor: item.color + "20" }]}>
              <MaterialCommunityIcons name={item.icon as any} size={18} color={item.color} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>{item.label}</Text>
              <Text style={[styles.settingDesc, { color: colors.mutedForeground }]}>{item.desc}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={18} color={colors.mutedForeground} />
          </View>
        ))}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 0 },
  header: { marginBottom: 16 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  presenceCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  presenceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  presenceTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  presenceGrid: { flexDirection: "row", gap: 20, flexWrap: "wrap" },
  presenceItem: { alignItems: "center", gap: 6, width: 64 },
  presenceAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  presenceInitials: { fontSize: 16, fontFamily: "Inter_700Bold" },
  presenceDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: "white",
  },
  presenceName: { fontSize: 12, fontFamily: "Inter_500Medium" },
  presenceLocation: { fontSize: 10, fontFamily: "Inter_400Regular" },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
    marginBottom: 12,
  },
  activeProfileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    marginBottom: 24,
  },
  activeProfileInfo: { flex: 1 },
  activeProfileName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  activeProfileRole: { fontSize: 12, fontFamily: "Inter_400Regular" },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  settingIconBg: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingInfo: { flex: 1, gap: 2 },
  settingLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  settingDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
