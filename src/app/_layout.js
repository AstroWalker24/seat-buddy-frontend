import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { PreviewSessionProvider, usePreviewSession } from '../preview/session';

export default function RootLayout() {
  return (
    <PreviewSessionProvider>
      <StatusBar style="auto" />
      <PreviewRoutes />
    </PreviewSessionProvider>
  );
}

function PreviewRoutes() {
  const { alias } = usePreviewSession();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="choose-alias" />
      <Stack.Protected guard={alias !== null}>
        <Stack.Screen name="my-journeys" />
        <Stack.Screen name="journey-details" />
        <Stack.Screen name="verify-journey" />
        <Stack.Screen name="reverify-journey" />
        <Stack.Screen name="berth-preferences" />
        <Stack.Screen name="discover-matches" />
        <Stack.Screen name="exchange-request" />
        <Stack.Screen name="exchange-requests" />
        <Stack.Screen name="chat" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="profile" />
      </Stack.Protected>
    </Stack>
  );
}
