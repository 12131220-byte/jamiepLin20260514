import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// 防止 Splash Screen 自動隱藏
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    // 隱藏 Splash Screen
    SplashScreen.hide();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ animationEnabled: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
