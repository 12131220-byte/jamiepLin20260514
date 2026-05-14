import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { StatusBar } from "expo-status-bar";

export default function DietPage() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons name="food-apple-outline" size={30} color="#0E1727" />
        </View>
        <Text style={styles.title}>飲食分析</Text>
        <Text style={styles.subtitle}>這一頁先保留為入口，之後可以接飲食紀錄、排便與水分分析。</Text>

        <Pressable style={styles.button} onPress={() => router.push("/data")}>
          <Text style={styles.buttonText}>回到數據頁</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    borderRadius: 28,
    padding: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#56CFE1",
  },
  title: {
    color: "#111827",
    fontSize: 26,
    fontWeight: "700",
  },
  subtitle: {
    color: "#4B5563",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  button: {
    marginTop: 6,
    height: 46,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFB36B",
  },
  buttonText: {
    color: "#0E1727",
    fontSize: 14,
    fontWeight: "700",
  },
});