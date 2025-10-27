import { Stack, useRouter,useSegments } from "expo-router";
import { useEffect, useState } from "react";
import Auth from "./auth";
import AuthProvider, { useAuth } from "@/lib/auth-context";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PaperProvider } from "react-native-paper";
import { GestureHandlerRootView } from "react-native-gesture-handler";

function RouteGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false); // Track if the component is mounted
  const { user } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    // Ensure the component is mounted before running navigation logic
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const isAuthRoute = segments[0] === 'auth';
    if (isMounted && !user && !isAuthRoute) {
      router.replace('/auth');
    }else if (isMounted && user && isAuthRoute) {
      router.replace('/');
    }
  }, [isMounted, user]);

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <AuthProvider>
      <PaperProvider>
      <SafeAreaProvider>
      <RouteGuard>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </RouteGuard>
      </SafeAreaProvider>
      </PaperProvider>
    </AuthProvider>
    </GestureHandlerRootView>
  );
}