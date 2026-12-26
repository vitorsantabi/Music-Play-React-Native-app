import { Tabs } from "expo-router";

export default function Layout() {
  return (
    <Tabs
      tabBar={() => null}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: "black" } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="novidades" />
      <Tabs.Screen name="radio" />
      <Tabs.Screen name="biblioteca" />
      <Tabs.Screen name="buscar" />
    </Tabs>
  );
}
