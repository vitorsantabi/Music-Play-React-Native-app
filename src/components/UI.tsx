import { isRunningInExpoGo } from "expo";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Image } from "expo-image";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { BlurView } from "expo-blur";
import { SymbolView, type SFSymbol } from "expo-symbols";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Album, type Artist, type Track } from "@/data/catalog";
import { useAudio } from "@/contexts/AudioContext";

// Keep the floating Expo Go menu clear of top-right actions.
export const menuInset = __DEV__ && isRunningInExpoGo() ? 54 : 0;
export const blue = "#51adff",
  muted = "#a5a5af",
  line = "rgba(255,255,255,0.17)";
export const row: ViewStyle = { flexDirection: "row", alignItems: "center" };
export const center: ViewStyle = { alignItems: "center", justifyContent: "center" };
export const label = { color: "white", fontSize: 16 };
export const sub = { color: muted, fontSize: 14 };
export const albumPage = (a: Album) =>
  router.push({ pathname: "/play/[album]", params: { album: a.id } });
export const artistPage = (a: Artist) =>
  router.push({ pathname: "/pages/[artist]", params: { artist: a.id } });
export const collection = (id: string) => router.push({ pathname: "/collection", params: { id } });
export const back = () => (router.canGoBack() ? router.back() : router.replace("/"));
const sf = {
  home: "house.fill",
  grid: "square.grid.2x2.fill",
  radio: "dot.radiowaves.left.and.right",
  library: "music.note.house.fill",
  search: "magnifyingglass",
  play: "play.fill",
  pause: "pause.fill",
  "play-forward": "forward.fill",
  "play-back": "backward.fill",
  star: "star.fill",
  "star-outline": "star",
  "ellipsis-horizontal": "ellipsis",
  "chevron-back": "chevron.left",
  "chevron-forward": "chevron.right",
  add: "plus",
  checkmark: "checkmark",
  shuffle: "shuffle",
  repeat: "repeat",
  list: "list.bullet",
  "share-outline": "square.and.arrow.up",
  information: "info",
  "volume-low": "speaker.fill",
  "volume-high": "speaker.wave.3.fill",
  "musical-notes": "music.note.list",
  "musical-note": "music.note",
  person: "person.fill",
  time: "clock",
  close: "xmark",
  albums: "square.stack.fill",
  pulse: "waveform",
  heart: "heart.fill",
  headset: "headphones",
  sparkles: "sparkles",
} satisfies Record<string, SFSymbol>;
type Name = keyof typeof sf;
export function Icon({
  name,
  size = 22,
  color = "white",
}: {
  name: Name;
  size?: number;
  color?: string;
}) {
  return Platform.OS === "ios" ? (
    <SymbolView
      name={sf[name]}
      size={size}
      tintColor={color}
      weight="medium"
      style={{ width: size + 4, height: size + 4 }}
    />
  ) : (
    <Ionicons name={name} size={size} color={color} />
  );
}
export function Tap({
  children,
  onPress,
  style,
  title,
  selected,
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  title?: string;
  selected?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && { opacity: 0.62 }]}
    >
      {children}
    </Pressable>
  );
}
export function Button({
  name,
  onPress,
  title,
  size = 21,
  color,
  style,
}: {
  name: Name;
  onPress: () => void;
  title: string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Tap title={title} style={[center, { width: 44, height: 44 }, style]} onPress={onPress}>
      <Icon name={name} size={size} color={color} />
    </Tap>
  );
}
export function Glass({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const base: ViewStyle = { overflow: "hidden", borderRadius: 48, ...row };
  if (isLiquidGlassAvailable())
    return (
      <GlassView colorScheme="dark" glassEffectStyle="regular" style={[base, style]}>
        {children}
      </GlassView>
    );
  return (
    <BlurView
      tint="dark"
      intensity={75}
      style={[base, { backgroundColor: "#262630b0", borderColor: "#ffffff33", borderWidth: 1 }, style]}
    >
      {children}
    </BlurView>
  );
}
export function Art({ source, size, radius = 8 }: { source: number; size: number; radius?: number }) {
  return (
    <Image
      source={source}
      enforceEarlyResizing
      contentFit="cover"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: "#242429",
        borderColor: "#ffffff15",
        borderWidth: StyleSheet.hairlineWidth,
      }}
    />
  );
}
export function Header({ title, onPress }: { title: string; onPress?: () => void }) {
  const titleNode = (
    <Text style={{ color: "white", fontSize: 21, letterSpacing: -0.45, fontWeight: "700" }}>
      {title}
    </Text>
  );
  const style = { ...row, marginHorizontal: 20, marginTop: 27, marginBottom: 12, gap: 3 };
  return onPress ? (
    <Tap onPress={onPress} style={style}>
      {titleNode}
      <Icon name="chevron-forward" size={15} color={muted} />
    </Tap>
  ) : (
    <View style={style}>{titleNode}</View>
  );
}
export function Top({ title, menu }: { title: string; menu?: () => void }) {
  const { top } = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      style={[
        row,
        {
          position: "absolute",
          top: top + 5,
          left: 16,
          right: 16 + menuInset,
          justifyContent: "space-between",
          zIndex: 9,
        },
      ]}
    >
      <Glass>
        <Button title="Voltar" name="chevron-back" onPress={back} />
      </Glass>
      {menu && (
        <Glass style={{ gap: 6, paddingHorizontal: 4 }}>
          <Button
            title="Compartilhar"
            name="share-outline"
            onPress={() => Share.share({ message: title + " • Music+" }).catch(console.warn)}
          />
          <Button title="Mais opções" name="ellipsis-horizontal" onPress={menu} />
        </Glass>
      )}
    </View>
  );
}
export function TogglePlay({ size = 21, style }: { size?: number; style?: ViewStyle }) {
  const a = useAudio();
  return (
    <Button
      title={a.playing ? "Pausar" : "Reproduzir"}
      name={a.playing ? "pause" : "play"}
      onPress={a.pauseOrResume}
      size={size}
      style={style}
    />
  );
}
export function useSongMenu() {
  const a = useAudio();
  return (song: Track, onAlbum?: () => void) => {
    const fav = a.library.favorites.includes(song.id);
    Alert.alert(song.title, song.album.artist.name, [
      {
        text: fav ? "Remover dos favoritos" : "Adicionar aos favoritos",
        onPress: () => a.toggle("favorites", song.id),
      },
      ...(song !== a.current ? [{ text: "Tocar a seguir", onPress: () => a.enqueue(song) }] : []),
      {
        text: "Ver álbum",
        onPress:
          onAlbum ??
          (() => {
            a.expand(false);
            albumPage(song.album);
          }),
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  };
}
export function SongRow({
  song,
  onPress,
  number,
}: {
  song: Track;
  onPress: () => void;
  number?: number;
}) {
  const a = useAudio(),
    menu = useSongMenu();
  const active = song === a.current;
  return (
    <View style={[row, { marginHorizontal: 20, gap: 11 }]}>
      <Tap onPress={onPress} style={[row, { flex: 1, gap: 11 }]}>
        {number ? (
          <View style={[center, { width: 19 }]}>
            {active ? (
              <Icon name={a.playing ? "pulse" : "pause"} size={14} color={blue} />
            ) : (
              <Text style={labelMuted}>{number}</Text>
            )}
          </View>
        ) : (
          <Art size={46} radius={6} source={song.album.image} />
        )}
        <View style={{ flex: 1, justifyContent: "center", height: number ? 50 : 62 }}>
          <Text numberOfLines={1} style={[label, active && { color: blue }]}>
            {song.title}
          </Text>
          {!number && (
            <Text numberOfLines={1} style={sub}>
              {song.album.artist.name}
            </Text>
          )}
        </View>
      </Tap>
      {a.library.favorites.includes(song.id) && <Icon name="star" size={12} color={blue} />}
      <Button
        title={"Opções de " + song.title}
        name="ellipsis-horizontal"
        size={17}
        color={muted}
        style={{ marginRight: -10 }}
        onPress={() => menu(song)}
      />
      <View
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          left: number ? 30 : 57,
          height: StyleSheet.hairlineWidth,
          backgroundColor: line,
        }}
      />
    </View>
  );
}
const labelMuted = { ...label, color: muted };
export function AlbumRow({ album }: { album: Album }) {
  return (
    <Tap
      onPress={() => albumPage(album)}
      style={[row, { marginHorizontal: 20, gap: 13, paddingVertical: 8 }]}
    >
      <Art size={76} source={album.image} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={label} numberOfLines={1}>
          {album.title}
        </Text>
        <Text style={sub}>
          {album.artist.name} · {album.year}
        </Text>
      </View>
      <Icon name="chevron-forward" size={14} color={muted} />
    </Tap>
  );
}
