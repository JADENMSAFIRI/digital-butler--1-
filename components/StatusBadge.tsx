import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StatusBadgeProps {
  label: string;
  status: "active" | "idle" | "off" | "alert";
  style?: ViewStyle;
}

export function StatusBadge({ label, status, style }: StatusBadgeProps) {
  const colors = useColors();

  const statusConfig = {
    active: { bg: colors.teal + "22", text: colors.teal, dot: colors.teal },
    idle: { bg: colors.gold + "22", text: colors.gold, dot: colors.gold },
    off: { bg: colors.mutedForeground + "22", text: colors.mutedForeground, dot: colors.mutedForeground },
    alert: { bg: colors.destructive + "22", text: colors.destructive, dot: colors.destructive },
  };

  const config = statusConfig[status];

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }, style]}>
      <View style={[styles.dot, { backgroundColor: config.dot }]} />
      <Text style={[styles.label, { color: config.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
});
