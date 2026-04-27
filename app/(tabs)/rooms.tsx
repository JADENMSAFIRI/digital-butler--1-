import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated from "react-native-reanimated";
import { fadeIn } from "@/hooks/useEntering";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useHome, Room } from "@/context/HomeContext";
import { RoomCard } from "@/components/RoomCard";
import { DeviceCard } from "@/components/DeviceCard";

export default function RoomsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rooms, toggleDevice } = useHome();
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const displayRoom = selectedRoom || rooms[0];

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
        <Text style={[styles.title, { color: colors.foreground }]}>Rooms</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {rooms.length} rooms, {rooms.flatMap(r => r.devices).filter(d => d.isOn).length} devices active
        </Text>
      </Animated.View>

      {/* Room selector */}
      <Animated.View entering={fadeIn(80)}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roomsScroll}>
          <View style={styles.roomsRow}>
            {rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onPress={(r) => setSelectedRoom(r)}
              />
            ))}
          </View>
        </ScrollView>
      </Animated.View>

      {/* Selected Room Details */}
      {displayRoom && (
        <Animated.View entering={fadeIn(160)}>
          <View style={styles.roomDetailHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {displayRoom.name}
            </Text>
            {displayRoom.temperature !== undefined && (
              <View style={[styles.tempBadge, { backgroundColor: colors.gold + "20", borderColor: colors.gold + "40" }]}>
                <MaterialCommunityIcons name="thermometer" size={14} color={colors.gold} />
                <Text style={[styles.tempText, { color: colors.gold }]}>{displayRoom.temperature}°C</Text>
              </View>
            )}
          </View>

          <View style={styles.devicesGrid}>
            {displayRoom.devices.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="devices" size={36} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No devices in this room</Text>
              </View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.devicesRow}>
                  {displayRoom.devices.map((device) => (
                    <DeviceCard key={device.id} device={device} onToggle={toggleDevice} />
                  ))}
                </View>
              </ScrollView>
            )}
          </View>
        </Animated.View>
      )}

      {/* All Rooms Overview */}
      <Animated.View entering={fadeIn(240)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>All Devices</Text>
        {rooms.map((room) =>
          room.devices.length > 0 ? (
            <View key={room.id} style={styles.roomGroup}>
              <View style={styles.roomGroupHeader}>
                <Text style={[styles.roomGroupName, { color: colors.mutedForeground }]}>
                  {room.name.toUpperCase()}
                </Text>
                <View style={[styles.roomLine, { backgroundColor: colors.border }]} />
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.devicesRow}>
                  {room.devices.map((device) => (
                    <DeviceCard key={device.id} device={device} onToggle={toggleDevice} />
                  ))}
                </View>
              </ScrollView>
            </View>
          ) : null
        )}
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
  roomsScroll: { marginBottom: 24 },
  roomsRow: { flexDirection: "row", gap: 10 },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
    marginBottom: 12,
  },
  roomDetailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  tempBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
    borderWidth: 1,
  },
  tempText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  devicesGrid: { marginBottom: 24 },
  devicesRow: { flexDirection: "row", gap: 10, paddingBottom: 4 },
  emptyState: { alignItems: "center", paddingVertical: 30, gap: 10 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  roomGroup: { marginBottom: 20 },
  roomGroupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  roomGroupName: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.2,
  },
  roomLine: { flex: 1, height: 1 },
});
