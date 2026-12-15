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
import { RADIUS, SPACING, SIZES } from "../../constants/spacing";
import { FONTS, FONT_SIZE } from "../../constants/typography";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.navigationBorder,
          borderTopWidth: 1,
          paddingTop: SPACING.sm,
        },

        tabBarLabelStyle: {
          fontFamily: FONTS.semiBold,
          fontSize: FONT_SIZE.caption,
          marginTop: SPACING.micro,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Beranda",
          tabBarIcon: ({ color }) => (
            <House size={SIZES.tabIcon} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: "Jelajahi",
          tabBarIcon: ({ color }) => (
            <Search size={SIZES.tabIcon} color={color} />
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
                size={SIZES.tabAddIcon}
                color={COLORS.white}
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
            <ClipboardList size={SIZES.tabIcon} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
          tabBarIcon: ({ color }) => (
            <UserRound size={SIZES.tabIcon} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: SIZES.tabAddButton,
    height: SIZES.tabAddButton,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
