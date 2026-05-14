import DataDashboard from "@/components/DataDashboard";
import { Stack } from "expo-router";

export default function DataPage() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <DataDashboard />
    </>
  );
}