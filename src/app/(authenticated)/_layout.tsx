import { Stack } from "expo-router";
import { colors } from "../../theme/colors";

export default function AuthenticatedLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="create-post" />
      <Stack.Screen name="post/[id]" />
      <Stack.Screen name="edit-post/[id]" />
      <Stack.Screen name="profile/[id]" />
    </Stack>
  );
}