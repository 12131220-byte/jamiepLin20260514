import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { Tabs, usePathname } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

type PillTabButtonProps = BottomTabBarButtonProps & {
  routeName: "home" | "kegel-tab" | "diet-tab" | "data-tab";
  icon: IconName;
  label: string;
};

function PillTabButton({ routeName, icon, label, ...props }: PillTabButtonProps) {
  const pathname = usePathname();
  const selectedByState = Boolean(props.accessibilityState?.selected);
  const selectedByPath =
    routeName === "home"
      ? pathname === "/home" || pathname === "/(tabs)/home"
      : pathname.includes(routeName);
  const focused = selectedByState || selectedByPath;

  return (
    <Pressable
      onPress={props.onPress}
      onLongPress={props.onLongPress}
      accessibilityRole={props.accessibilityRole}
      accessibilityState={props.accessibilityState}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      style={[styles.tabHitArea, props.style]}
    >
      <View style={[styles.tabPill, focused && styles.tabPillActive]}>
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={focused ? "#FFFFFF" : "#64748B"}
        />
        <Text style={[styles.tabText, focused && styles.tabTextActive]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/**
 * Tabs 布局
 * 定義應用的底部分頁導航結構
 * 包含：首頁、凱格爾運動、飲食分析、數據儀表板
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          left: 21,
          right: 21,
          bottom: 21,
          height: 78,
          borderRadius: 40,
          backgroundColor: "#FFFFFF",
          borderWidth: 1,
          borderColor: "#E5E7EB",
          overflow: "hidden",
          paddingHorizontal: 8,
          paddingTop: 7,
          paddingBottom: 7,
        },
        sceneStyle: {
          backgroundColor: "#F8FAFC",
        },
      }}
    >
      {/* 首頁 - 預設頁面 */}
      <Tabs.Screen
        name="home"
        options={{
          title: "主頁",
          tabBarButton: (props) => (
            <PillTabButton
              {...props}
              routeName="home"
              icon="home-outline"
              label="主頁"
            />
          ),
        }}
      />

      {/* 凱格爾運動 */}
      <Tabs.Screen
        name="kegel-tab"
        options={{
          title: "凱格爾",
          tabBarButton: (props) => (
            <PillTabButton
              {...props}
              routeName="kegel-tab"
              icon="dumbbell"
              label="凱格爾"
            />
          ),
        }}
      />

      {/* 飲食分析 */}
      <Tabs.Screen
        name="diet-tab"
        options={{
          title: "飲食分析",
          tabBarButton: (props) => (
            <PillTabButton
              {...props}
              routeName="diet-tab"
              icon="food-apple-outline"
              label="飲食分析"
            />
          ),
        }}
      />

      {/* 數據儀表板 */}
      <Tabs.Screen
        name="data-tab"
        options={{
          title: "數據",
          tabBarButton: (props) => (
            <PillTabButton
              {...props}
              routeName="data-tab"
              icon="chart-box-outline"
              label="數據"
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabHitArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tabPill: {
    borderRadius: 999,
    minWidth: 72,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tabPillActive: {
    backgroundColor: "#F97316",
  },
  tabText: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
});
