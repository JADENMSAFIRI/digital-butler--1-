import React, { useCallback } from "react";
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
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Room } from "@/context/HomeContext";

interface RoomCardProps {
  room: Room;
  onPress: (room: Room) => void;
}

const roomIcons: Record<string, string> = {
  living: "sofa-outline",
  bedroom: "bed-outline",
  kitchen: "countertop-outline",
  bathroom: "shower",
  office: "desk",
  garage: "garage",
  garden: "flower-outline",
  dining: "silverware-fork-knife",
};

export function RoomCard({ room, onPress }: RoomCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const activeDevices = room.devices.filter((d) => d.isOn).length;
  const totalDevices = room.devices.length;
  const hasActivity = activeDevices > 0;

  const iconName = roomIcons[room.type] || "home-outline";
  const accentColor = hasActivity ? colors.gold : colors.mutedForeground;

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPressIn={() => { scale.value = withSpring(0.96); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={() => onPress(room)}
        activeOpacity={1}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: hasActivity ? accentColor + "40" : colors.border,
          },
        ]}
      >
        <View style={styles.header}>
          <View style={[styles.iconBg, { backgroundColor: accentColor + "20" }]}>
            <MaterialCommunityIcons name={iconName as any} size={22} color={accentColor} />
          </View>
          {hasActivity && (
            <View style={[styles.activeDot, { backgroundColor: colors.teal }]} />
          )}
        </View>
        <Text style={[styles.name, { color: colors.foreground }]}>{room.name}</Text>
        <Text style={[styles.devices, { color: colors.mutedForeground }]}>
          {activeDevices}/{totalDevices} active
        </Text>
        {room.temperature !== undefined && (
          <Text style={[styles.temp, { color: colors.gold }]}>
            {room.temperature}°
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 130,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    gap: 6,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  iconBg: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
  },
  name: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  devices: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  temp: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
