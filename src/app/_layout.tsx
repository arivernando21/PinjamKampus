import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "../providers/AuthProvider";

import { StudentVerificationProvider } from "../providers/StudentVerificationProvider";

import AuthGuard from "../components/auth/AuthGuard";

import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";

import { COLORS } from "../constants/colors";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (fontError) {
    throw fontError;
  }

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StudentVerificationProvider>
          <StatusBar style="dark" />

          <AuthGuard>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: {
                  backgroundColor: COLORS.background,
                },
                animation: "slide_from_right",
              }}
            />
          </AuthGuard>
        </StudentVerificationProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
