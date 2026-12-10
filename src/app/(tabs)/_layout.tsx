
import { Tabs } from "expo-router";

import {
  House,
  Search,
  Plus,
  ClipboardList,
  UserRound,
} from "lucide-react-native";

import { StyleSheet, View } from "react-native";

import { COLORS } from "../../constants/colors";
import { FONTS } from "../../constants/typography";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: "#64748B",
        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E2E8E2",
          borderTopWidth: 1,
          paddingTop: 8,
        },

        tabBarLabelStyle: {
          fontFamily: FONTS.semiBold,
          fontSize: 10,
          marginTop: 3,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Beranda",
          tabBarIcon: ({ color }) => (
            <House size={23} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: "Jelajahi",
          tabBarIcon: ({ color }) => (
            <Search size={23} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="add-item"
        options={{
          title: "Tambah",
          tabBarIcon: () => (
            <View style={styles.addButton}>
              <Plus
                size={25}
                color="#FFFFFF"
                strokeWidth={2.5}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="activity"
        options={{
          title: "Aktivitas",
          tabBarIcon: ({ color }) => (
            <ClipboardList size={23} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
          tabBarIcon: ({ color }) => (
            <UserRound size={23} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
