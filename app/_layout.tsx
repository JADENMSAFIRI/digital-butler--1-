import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { HomeProvider } from "@/context/HomeContext";
import { AuthProvider } from "@/context/AuthContext";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

const isWeb = Platform.OS === "web";

// Fonts loaded from local assets/fonts/ — avoids any package-version issues.
// Web: skip Inter (prevents FontFace API timeout); system fonts used instead.
const NATIVE_FONTS = {
  Inter_400Regular:  require("../assets/fonts/Inter_400Regular.ttf"),
  Inter_500Medium:   require("../assets/fonts/Inter_500Medium.ttf"),
  Inter_600SemiBold: require("../assets/fonts/Inter_600SemiBold.ttf"),
  Inter_700Bold:     require("../assets/fonts/Inter_700Bold.ttf"),
};

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(isWeb ? {} : NATIVE_FONTS);

  // Safety valve: if useFonts hangs for > 4 s on native, render anyway.
  const [fontTimedOut, setFontTimedOut] = useState(false);
  useEffect(() => {
    if (isWeb) return;
    const t = setTimeout(() => setFontTimedOut(true), 4000);
    return () => clearTimeout(t);
  }, []);

  const isReady = fontsLoaded || !!fontError || fontTimedOut;

  useEffect(() => {
    if (isReady) SplashScreen.hideAsync();
  }, [isReady]);

  if (!isReady) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <HomeProvider>
              <GestureHandlerRootView>
                {isWeb ? (
                  <RootLayoutNav />
                ) : (
                  <KeyboardProvider>
                    <RootLayoutNav />
                  </KeyboardProvider>
                )}
              </GestureHandlerRootView>
            </HomeProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
