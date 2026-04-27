import React, { useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Switch,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { Automation } from "@/context/HomeContext";

interface AutomationCardProps {
  automation: Automation;
  onToggle: (id: string) => void;
  onPress?: (automation: Automation) => void;
}

const automationIcons: Record<string, { name: string; lib: "mc" | "ion" }> = {
  morning: { name: "weather-sunny", lib: "mc" },
  bedtime: { name: "weather-night", lib: "mc" },
  away: { name: "home-export-outline", lib: "mc" },
  arrival: { name: "home-import-outline", lib: "mc" },
  movie: { name: "movie-play-outline", lib: "mc" },
  workout: { name: "dumbbell", lib: "mc" },
  focus: { name: "brain", lib: "mc" },
  dinner: { name: "silverware-fork-knife", lib: "mc" },
  security: { name: "shield-home-outline", lib: "mc" },
  eco: { name: "leaf", lib: "mc" },
};

export function AutomationCard({ automation, onToggle, onPress }: AutomationCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.97);
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1);
  }, [scale]);

  const handleToggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle(automation.id);
  }, [automation.id, onToggle]);

  const iconConfig = automationIcons[automation.icon] || { name: "cog-outline", lib: "mc" };

  const getColor = () => {
    if (!automation.isActive) return colors.mutedForeground;
    switch (automation.category) {
      case "morning": return "#F5A623";
      case "evening": return "#9B59B6";
      case "security": return colors.teal;
      case "comfort": return "#4CAF7D";
      case "energy": return colors.gold;
      default: return colors.primary;
    }
  };

  const accentColor = getColor();

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress?.(automation)}
        activeOpacity={1}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: automation.isActive ? accentColor + "40" : colors.border,
          },
        ]}
      >
        <View style={styles.left}>
          <View
            style={[
              styles.iconBg,
              { backgroundColor: accentColor + "20" },
            ]}
          >
            <MaterialCommunityIcons
              name={iconConfig.name as any}
              size={20}
              color={accentColor}
            />
          </View>
          <View style={styles.info}>
            <Text style={[styles.name, { color: colors.foreground }]}>
              {automation.name}
            </Text>
            <Text style={[styles.trigger, { color: colors.mutedForeground }]} numberOfLines={1}>
              {automation.trigger}
            </Text>
            <Text style={[styles.actions, { color: colors.mutedForeground }]} numberOfLines={1}>
              {automation.actions.length} action{automation.actions.length !== 1 ? "s" : ""}
            </Text>
          </View>
        </View>
        <Switch
          value={automation.isActive}
          onValueChange={handleToggle}
          trackColor={{ false: colors.muted, true: accentColor + "70" }}
          thumbColor={automation.isActive ? accentColor : colors.mutedForeground}
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  trigger: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  actions: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
