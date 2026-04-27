import React, { useState, useMemo } from "react";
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
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useHome } from "@/context/HomeContext";
import { AutomationCard } from "@/components/AutomationCard";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "morning", label: "Morning" },
  { id: "evening", label: "Evening" },
  { id: "security", label: "Security" },
  { id: "comfort", label: "Comfort" },
  { id: "energy", label: "Energy" },
  { id: "custom", label: "Custom" },
];

export default function AutomationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { automations, toggleAutomation } = useHome();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return automations;
    return automations.filter((a) => a.category === selectedCategory);
  }, [automations, selectedCategory]);

  const activeCount = automations.filter((a) => a.isActive).length;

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
          <Text style={[styles.title, { color: colors.foreground }]}>Automations</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {activeCount} of {automations.length} active
          </Text>
        </View>
        <View style={[styles.addBtn, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
          <MaterialCommunityIcons name="plus" size={20} color={colors.primary} />
        </View>
      </Animated.View>

      {/* AI Summary */}
      <Animated.View
        entering={fadeIn(80)}
        style={[
          styles.aiSummary,
          { backgroundColor: colors.teal + "15", borderColor: colors.teal + "30" },
        ]}
      >
        <MaterialCommunityIcons name="brain" size={20} color={colors.teal} />
        <Text style={[styles.aiText, { color: colors.foreground }]}>
          Butler suggests enabling{" "}
          <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.teal }}>Movie Night</Text>
          {" "}— you typically watch movies on Friday evenings.
        </Text>
      </Animated.View>

      {/* Category Filter */}
      <Animated.View entering={fadeIn(150)}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          <View style={styles.filterRow}>
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setSelectedCategory(cat.id);
                  }}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterLabel,
                      { color: isSelected ? colors.primaryForeground : colors.mutedForeground },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </Animated.View>

      {/* Automations List */}
      <Animated.View entering={fadeIn(220)}>
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="cog-off-outline" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No automations in this category
            </Text>
          </View>
        ) : (
          filtered.map((automation) => (
            <AutomationCard
              key={automation.id}
              automation={automation}
              onToggle={toggleAutomation}
            />
          ))
        )}
      </Animated.View>

      {/* Suggestions */}
      <Animated.View entering={fadeIn(300)}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Suggested by Butler</Text>
        {[
          { name: "Commute Prep", desc: "Pre-heat car & coffee 30 min before typical departure", icon: "car-outline" },
          { name: "Energy Save Night", desc: "Reduce lighting 30% after 9PM automatically", icon: "leaf" },
        ].map((s, i) => (
          <View
            key={i}
            style={[
              styles.suggestionCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={[styles.suggIconBg, { backgroundColor: colors.gold + "20" }]}>
              <MaterialCommunityIcons name={s.icon as any} size={18} color={colors.gold} />
            </View>
            <View style={styles.suggInfo}>
              <Text style={[styles.suggName, { color: colors.foreground }]}>{s.name}</Text>
              <Text style={[styles.suggDesc, { color: colors.mutedForeground }]}>{s.desc}</Text>
            </View>
            <TouchableOpacity
              style={[styles.addSuggBtn, { borderColor: colors.primary + "60" }]}
            >
              <MaterialCommunityIcons name="plus" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
        ))}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 0 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    marginTop: 4,
  },
  aiSummary: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 20,
  },
  aiText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  filterScroll: { marginBottom: 20 },
  filterRow: { flexDirection: "row", gap: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 100,
    borderWidth: 1,
  },
  filterLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  emptyState: { alignItems: "center", paddingVertical: 40, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
    marginBottom: 12,
    marginTop: 8,
  },
  suggestionCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 10,
  },
  suggIconBg: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  suggInfo: { flex: 1, gap: 2 },
  suggName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  suggDesc: { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16 },
  addSuggBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
