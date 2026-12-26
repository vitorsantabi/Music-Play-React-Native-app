import { ScrollView, Text, View, useWindowDimensions, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ReactNode } from "react";
import { artists, tracks, type Album, type Artist } from "@/data/catalog";
import { useAudio } from "@/contexts/AudioContext";
import {
  menuInset,
  Tap,
  Art,
  Icon,
  albumPage,
  artistPage,
  collection,
  center,
  row,
  sub,
  label,
} from "./UI";

export const rail = { paddingHorizontal: 20, gap: 12 };
export function Screen({
  title,
  children,
  profile = false,
}: {
  title: string;
  children: ReactNode;
  profile?: boolean;
}) {
  const insets = useSafeAreaInsets(),
    { library } = useAudio();
  return (
    <ScrollView
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 145 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[row, { paddingHorizontal: 20, justifyContent: "space-between", marginBottom: 2 }]}>
        <Text style={{ color: "white", fontWeight: "700", fontSize: 35, letterSpacing: -1 }}>
          {title}
        </Text>
        {profile && (
          <Tap
            title="Meu perfil"
            onPress={() =>
              Alert.alert(
                "Vitor",
                tracks.length + " músicas no dispositivo · " + library.favorites.length + " favoritas",
                [{ text: "Ver favoritas", onPress: () => collection("favorites") }, { text: "Fechar" }],
              )
            }
            style={{ marginRight: menuInset, padding: 3, borderRadius: 30, backgroundColor: "#333" }}
          >
            <Art source={require("@/images/hd/userAvatar.webp")} size={38} radius={20} />
          </Tap>
        )}
      </View>
      {children}
    </ScrollView>
  );
}
export function Albums({ items, years = false }: { items: Album[]; years?: boolean }) {
  const size = Math.min(185, Math.round(useWindowDimensions().width * 0.36));
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={rail}>
      {items.map((item) => (
        <Tap key={item.id} onPress={() => albumPage(item)} style={{ width: size }}>
          <Art size={size} source={item.image} />
          <Text numberOfLines={1} style={{ ...label, fontSize: 14, fontWeight: "500", marginTop: 7 }}>
            {item.title}
          </Text>
          <Text numberOfLines={1} style={sub}>
            {years ? item.year : item.artist.name}
          </Text>
        </Tap>
      ))}
    </ScrollView>
  );
}
export function Artists({ items = artists }: { items?: Artist[] }) {
  return (
    <ScrollView
      horizontal
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={rail}
      showsHorizontalScrollIndicator={false}
    >
      {items.map((item) => (
        <Tap key={item.id} style={{ alignItems: "center", gap: 8 }} onPress={() => artistPage(item)}>
          <Art source={item.image} size={108} radius={54} />
          <Text style={label}>{item.name}</Text>
        </Tap>
      ))}
    </ScrollView>
  );
}
export function Highlights() {
  const width = Math.min(270, Math.round(useWindowDimensions().width * 0.55));
  const a = useAudio();
  return (
    <ScrollView
      horizontal
      decelerationRate="fast"
      snapToInterval={width + 12}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={rail}
    >
      {["Músicas favoritas", "Descobertas", "Estação pop"].map((title, i) => (
        <Tap
          key={title}
          style={{
            width,
            height: width * 1.33,
            borderRadius: 18,
            overflow: "hidden",
            backgroundColor: "#9b9ea0",
            padding: 16,
            justifyContent: "space-between",
          }}
          onPress={() =>
            i === 0
              ? collection("favorites")
              : i === 1
                ? a.playMix(tracks)
                : a.playMix(tracks.filter((t) => t.album.genre === "Pop"))
          }
        >
          {i === 0 ? (
            <View
              style={[
                center,
                { backgroundColor: "#ecedef", borderRadius: 9, width: "100%", aspectRatio: 1 },
              ]}
            >
              <Icon name="star" color="#ed3c47" size={width * 0.44} />
            </View>
          ) : (
            <View style={{ position: "absolute", inset: 0 }}>
              <LinearGradient
                colors={i === 1 ? ["#242188", "#6435bd", "#241978"] : ["#ff9f5e", "#c70065", "#5b145e"]}
                style={{ flex: 1 }}
              />
              {[0, 1, 2, 3, 4].map((n) => (
                <LinearGradient
                  key={n}
                  colors={i === 1 ? ["#4ed5ad", "#4173a9"] : ["#ffce70", "#ff497a"]}
                  start={{ x: 1, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={{
                    position: "absolute",
                    height: width * 1.55,
                    width: width * 1.55,
                    borderRadius: i === 1 ? 38 : width,
                    transform: [{ rotate: "45deg" }],
                    top: -width * 0.11,
                    left: width * (-0.7 - n * 0.19),
                    opacity: 0.46,
                  }}
                />
              ))}
            </View>
          )}
          <View style={{ marginTop: "auto", gap: 1 }}>
            <Text style={{ color: "#fff", fontSize: 13 }}>
              {i ? "Feito para você" : "Feito por você"}
            </Text>
            <Text numberOfLines={1} style={{ ...label, fontSize: 14, fontWeight: "600" }}>
              {title}
            </Text>
            {i === 0 && (
              <Text style={{ color: "white", fontSize: 13 }} numberOfLines={1}>
                {a.library.favorites.length
                  ? a.library.favorites.length + " na sua seleção"
                  : "Suas músicas com estrela"}
              </Text>
            )}
          </View>
        </Tap>
      ))}
    </ScrollView>
  );
}
