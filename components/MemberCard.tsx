import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { FamilyMember } from "@/context/HomeContext";

interface MemberCardProps {
  member: FamilyMember;
  onPress?: (member: FamilyMember) => void;
}

const avatarColors = [
  "#D4A843", "#00C4B4", "#5B8DEF", "#E05252", "#4CAF7D",
];

const presenceIcons: Record<string, string> = {
  home: "home",
  away: "map-marker-outline",
  work: "briefcase-outline",
  gym: "dumbbell",
  school: "school-outline",
};

export function MemberCard({ member, onPress }: MemberCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const avatarColor = avatarColors[member.avatarIndex % avatarColors.length];
  const initials = member.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const isHome = member.presence === "home";

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPressIn={() => { scale.value = withSpring(0.97); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={() => onPress?.(member)}
        activeOpacity={1}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: isHome ? avatarColor + "40" : colors.border,
          },
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: avatarColor + "25", borderColor: avatarColor + "60" }]}>
          <Text style={[styles.initials, { color: avatarColor }]}>{initials}</Text>
          <View
            style={[
              styles.presenceDot,
              { backgroundColor: isHome ? "#4CAF7D" : colors.mutedForeground },
            ]}
          />
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.foreground }]}>{member.name}</Text>
          <Text style={[styles.role, { color: colors.mutedForeground }]}>{member.role}</Text>
          <View style={styles.presenceRow}>
            <MaterialCommunityIcons
              name={(presenceIcons[member.presence] || "help-circle-outline") as any}
              size={12}
              color={isHome ? "#4CAF7D" : colors.mutedForeground}
            />
            <Text style={[styles.presence, { color: isHome ? "#4CAF7D" : colors.mutedForeground }]}>
              {member.presence.charAt(0).toUpperCase() + member.presence.slice(1)}
            </Text>
          </View>
        </View>
        <View style={styles.right}>
          <Text style={[styles.prefsLabel, { color: colors.mutedForeground }]}>
            Preferences
          </Text>
          {member.preferences.map((pref, i) => (
            <Text key={i} style={[styles.pref, { color: colors.mutedForeground }]} numberOfLines={1}>
              {pref}
            </Text>
          ))}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  initials: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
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
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  role: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  presenceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  presence: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  right: {
    alignItems: "flex-end",
    gap: 2,
    maxWidth: 100,
  },
  prefsLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  pref: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
  },
});
