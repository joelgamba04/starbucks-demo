import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from "expo-status-bar";

import { useColorScheme } from "react-native";

import { SafeAreaProvider } from "react-native-safe-area-context";
import { SessionProvider } from "../src/state/session";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <SafeAreaProvider>
        <SessionProvider>
          <Stack screenOptions={{ headerShown: false }} />
          <StatusBar style="auto" />
        </SessionProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
