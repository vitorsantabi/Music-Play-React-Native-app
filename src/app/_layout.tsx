import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { AudioProvider } from "@/contexts/AudioContext";
import Dock from "@/components/Dock";

export default function Layout() {
  return (
    <AudioProvider>
      <View style={{ flex: 1, backgroundColor: "black" }}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "black" } }} />
        <Dock />
      </View>
    </AudioProvider>
  );
}
