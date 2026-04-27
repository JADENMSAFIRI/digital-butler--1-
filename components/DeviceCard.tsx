import React, { useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Switch,
  useColorScheme,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { Device } from "@/context/HomeContext";

interface DeviceCardProps {
  device: Device;
  onToggle: (id: string) => void;
  onPress?: (device: Device) => void;
}

export function DeviceCard({ device, onToggle, onPress }: DeviceCardProps) {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.96);
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1);
  }, [scale]);

  const handleToggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle(device.id);
  }, [device.id, onToggle]);

  const getIcon = () => {
    const iconColor = device.isOn ? colors.gold : colors.mutedForeground;
    const size = 22;
    switch (device.type) {
      case "light":
        return <Ionicons name={device.isOn ? "bulb" : "bulb-outline"} size={size} color={iconColor} />;
      case "climate":
        return <MaterialCommunityIcons name="thermometer" size={size} color={iconColor} />;
      case "security":
        return <MaterialCommunityIcons name={device.isOn ? "shield-check" : "shield-off-outline"} size={size} color={iconColor} />;
      case "speaker":
        return <MaterialCommunityIcons name={device.isOn ? "speaker" : "speaker-off"} size={size} color={iconColor} />;
      case "tv":
        return <MaterialCommunityIcons name="television" size={size} color={iconColor} />;
      case "lock":
        return <Ionicons name={device.isOn ? "lock-closed" : "lock-open"} size={size} color={iconColor} />;
      case "camera":
        return <Feather name="camera" size={size} color={iconColor} />;
      default:
        return <Feather name="cpu" size={size} color={iconColor} />;
    }
  };

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress?.(device)}
        activeOpacity={1}
        style={[
          styles.card,
          {
            backgroundColor: device.isOn
              ? (isDark ? colors.gold + "15" : colors.gold + "12")
              : colors.card,
            borderColor: device.isOn ? colors.gold + "40" : colors.border,
          },
        ]}
      >
        <View style={styles.iconContainer}>
          <View
            style={[
              styles.iconBg,
              {
                backgroundColor: device.isOn
                  ? colors.gold + "20"
                  : (isDark ? colors.surface + "80" : colors.muted),
              },
            ]}
          >
            {getIcon()}
          </View>
        </View>
        <Text
          style={[
            styles.name,
            { color: device.isOn ? colors.foreground : colors.mutedForeground },
          ]}
          numberOfLines={1}
        >
          {device.name}
        </Text>
        <Text style={[styles.room, { color: colors.mutedForeground }]} numberOfLines={1}>
          {device.room}
        </Text>
        {device.value !== undefined && (
          <Text style={[styles.value, { color: colors.gold }]}>
            {device.type === "climate" ? `${device.value}°` : `${device.value}%`}
          </Text>
        )}
        <Switch
          value={device.isOn}
          onValueChange={handleToggle}
          trackColor={{ false: colors.muted, true: colors.gold + "60" }}
          thumbColor={device.isOn ? colors.gold : colors.mutedForeground}
          style={styles.switch}
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 140,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    gap: 6,
  },
  iconContainer: {
    marginBottom: 4,
  },
  iconBg: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  room: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  value: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  switch: {
    marginTop: 4,
    alignSelf: "flex-start",
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
  },
});
