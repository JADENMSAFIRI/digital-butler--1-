import React from "react";
import { StyleSheet, View, ViewStyle, useColorScheme } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";

interface GradientBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: "primary" | "card" | "subtle";
}

export function GradientBackground({ children, style, variant = "primary" }: GradientBackgroundProps) {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const gradients = {
    primary: isDark
      ? ["#0B0F1A", "#121929", "#0B0F1A"] as const
      : ["#F4F1EB", "#EDE8E0", "#F4F1EB"] as const,
    card: isDark
      ? ["#151B2E", "#1C2438"] as const
      : ["#FFFFFF", "#F9F7F3"] as const,
    subtle: isDark
      ? ["#0B0F1A", "#131820"] as const
      : ["#F9F7F3", "#F4F1EB"] as const,
  };

  return (
    <LinearGradient
      colors={gradients[variant]}
      style={[styles.container, style]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
