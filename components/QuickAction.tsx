import React, { useCallback } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

interface QuickActionProps {
  label: string;
  icon: string;
  color?: string;
  onPress: () => void;
  active?: boolean;
}

export function QuickAction({ label, icon, color, onPress, active = false }: QuickActionProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const accentColor = color || colors.gold;

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  }, [onPress]);

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPressIn={() => { scale.value = withSpring(0.92); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={handlePress}
        activeOpacity={1}
        style={styles.container}
      >
        <View
          style={[
            styles.iconBg,
            {
              backgroundColor: active ? accentColor + "30" : accentColor + "18",
              borderColor: active ? accentColor + "60" : accentColor + "30",
            },
          ]}
        >
          <MaterialCommunityIcons
            name={icon as any}
            size={24}
            color={active ? accentColor : accentColor + "CC"}
          />
        </View>
        <Text style={[styles.label, { color: colors.foreground }]} numberOfLines={2}>
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 8,
    width: 72,
  },
  iconBg: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    lineHeight: 15,
  },
});
