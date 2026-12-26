import { router, usePathname } from "expo-router";
import { Text, View, Keyboard, Platform } from "react-native";
import { useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAudio } from "@/contexts/AudioContext";
import { Art, Glass, Tap, Button, Icon, TogglePlay, blue, center, row } from "./UI";
import FullPlayer from "./FullPlayer";

const tabs = [
  ["/", "Início", "home"],
  ["/novidades", "Novidades", "grid"],
  ["/radio", "Rádio", "radio"],
  ["/biblioteca", "Biblioteca", "library"],
  ["/buscar", "Buscar", "search"],
] as const;

export default function Dock() {
  const a = useAudio(),
    path = usePathname(),
    { bottom } = useSafeAreaInsets();
  const [keyboard, show] = useState(false);
  useEffect(() => {
    const open = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => show(true),
    );
    const close = Keyboard.addListener("keyboardDidHide", () => show(false));
    return () => {
      open.remove();
      close.remove();
    };
  }, []);
  const detail = !tabs.some(([route]) => route === path);
  return (
    <>
      {!keyboard && (
        <View
          style={{
            position: "absolute",
            bottom: Math.max(11, bottom - 11),
            width: "91%",
            maxWidth: 560,
            alignSelf: "center",
            gap: 8,
          }}
          pointerEvents="box-none"
        >
          <View style={[row, { gap: 10 }]}>
            {detail && (
              <Glass>
                <Button
                  title="Início"
                  color={blue}
                  size={24}
                  style={{ height: 50, width: 50 }}
                  name="home"
                  onPress={() => router.dismissTo("/")}
                />
              </Glass>
            )}
            <Glass style={{ flex: 1, height: 51, paddingLeft: 14, paddingRight: detail ? 5 : 10 }}>
              <Tap
                style={[row, { flex: 1, gap: 9 }]}
                onPress={() => a.expand(true)}
                title={"Abrir player de " + a.current.title}
              >
                <Art size={33} source={a.current.album.image} radius={6} />
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ color: "white", fontWeight: "600", fontSize: 14 }}>
                    {a.current.title}
                  </Text>
                  <Text numberOfLines={1} style={{ color: "#eee", fontSize: 13 }}>
                    {a.current.album.artist.name}
                  </Text>
                </View>
              </Tap>
              <TogglePlay size={19} />
              {!detail && <Button title="Próxima" name="play-forward" onPress={a.next} size={21} />}
            </Glass>
            {detail && (
              <Glass>
                <Button
                  title="Buscar"
                  name="search"
                  size={24}
                  style={{ height: 50, width: 50 }}
                  onPress={() => router.dismissTo("/buscar")}
                />
              </Glass>
            )}
          </View>
          {!detail && (
            <Glass style={{ padding: 4, height: 64 }}>
              {tabs.map(([route, title, name]) => {
                const active = path === route,
                  color = active ? blue : "white";
                return (
                  <Tap
                    key={route}
                    onPress={() => router.navigate(route)}
                    selected={active}
                    style={[
                      center,
                      {
                        flex: 1,
                        borderRadius: 36,
                        height: 55,
                        backgroundColor: active ? "#ffffff1a" : "transparent",
                      },
                    ]}
                  >
                    <Icon name={name} color={color} size={24} />
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={{ fontSize: 10.5, fontWeight: "600", color, letterSpacing: -0.25 }}
                    >
                      {title}
                    </Text>
                  </Tap>
                );
              })}
            </Glass>
          )}
        </View>
      )}
      {a.expanded && <FullPlayer />}
    </>
  );
}
