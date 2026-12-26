import { useState } from "react";
import {
  FlatList,
  Modal,
  View,
  StyleSheet,
  Text,
  useWindowDimensions,
  PanResponder,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { useAudioPlayerStatus } from "expo-audio";
import Slider from "@react-native-community/slider";
import { LinearGradient } from "expo-linear-gradient";
import { useAudio } from "@/contexts/AudioContext";
import { clock } from "@/data/catalog";
import {
  Button,
  TogglePlay,
  Tap,
  Icon,
  SongRow,
  artistPage,
  albumPage,
  useSongMenu,
  blue,
  row,
  center,
} from "./UI";

const faint = "#ffffffad";
const spread = { ...row, justifyContent: "space-between" } as const;
const timing = { fontWeight: "500", fontVariant: ["tabular-nums"], fontSize: 12, color: faint } as const;
export default function FullPlayer() {
  const a = useAudio(),
    status = useAudioPlayerStatus(a.player);
  const menu = useSongMenu();
  const [showQueue, setQueue] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const [volume, setVolume] = useState(() => a.player.volume);
  const { height, width } = useWindowDimensions(),
    { top, bottom } = useSafeAreaInsets();
  const track = a.current,
    album = track.album;
  const favorite = a.library.favorites.includes(track.id);
  const duration = status.duration > 0 ? status.duration : track.seconds;
  const time = preview ?? Math.min(status.currentTime || 0, duration);
  const close = () => a.expand(false);
  const controls = Math.min(340, Math.round(height * 0.405));
  const pad = Math.max(bottom, 20);
  const hero = height - controls - pad;
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && g.dy > Math.abs(g.dx),
    onPanResponderRelease: (_, g) => {
      if (g.dy > 60 || g.vy > 1) close();
    },
  });
  const openAlbum = () => {
    close();
    albumPage(album);
  };
  return (
    <Modal
      animationType="slide"
      visible
      onRequestClose={close}
      presentationStyle="fullScreen"
      statusBarTranslucent
    >
      <View style={{ flex: 1, backgroundColor: album.color }}>
        <Image source={album.image} contentFit="cover" blurRadius={48} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={["#0001", album.color + "b5", "#050612da"]}
          style={StyleSheet.absoluteFill}
        />
        {!showQueue && (
          <View {...pan.panHandlers} style={{ height: hero + 36 }}>
            <Image
              source={album.image}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              allowDownscaling={false}
              transition={280}
            />
            <LinearGradient
              colors={["#0004", "transparent", "transparent", album.color + "7a", album.color]}
              locations={[0, 0.25, 0.66, 0.84, 1]}
              style={StyleSheet.absoluteFill}
            />
          </View>
        )}
        <Tap
          title="Fechar player"
          style={[center, { position: "absolute", top: top + 1, zIndex: 3, width: "100%", height: 36 }]}
          onPress={close}
        >
          <View style={{ height: 4, width: 58, borderRadius: 3, backgroundColor: "#ffffff73" }} />
        </Tap>
        {showQueue && (
          <View
            style={{
              height: hero,
              paddingTop: top + 43,
              paddingBottom: 12,
              backgroundColor: "#070912a6",
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 24,
                fontWeight: "700",
                marginHorizontal: 20,
                marginBottom: 8,
              }}
            >
              Fila de reprodução
            </Text>
            <FlatList
              data={a.queue.order}
              initialScrollIndex={a.queue.index}
              getItemLayout={(_, i) => ({ offset: 62 * i, length: 62, index: i })}
              renderItem={({ item, index }) => <SongRow song={item} onPress={() => a.jump(index)} />}
            />
          </View>
        )}
        <LinearGradient
          pointerEvents="none"
          colors={[album.color, album.color + "00"]}
          style={{
            position: "absolute",
            top: showQueue ? hero : hero + 35,
            height: controls * 0.75,
            width: "100%",
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: pad,
            height: controls,
            width: "100%",
            maxWidth: 600,
            alignSelf: "center",
            paddingHorizontal: Math.min(width * 0.08, 40),
            justifyContent: "space-between",
          }}
        >
          <View style={[row, { marginRight: -8 }]}>
            <View style={{ flex: 1 }}>
              <Tap onPress={openAlbum}>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={{ fontWeight: "700", letterSpacing: -0.4, fontSize: 22, color: "white" }}
                >
                  {track.title}
                </Text>
              </Tap>
              <Tap
                onPress={() => {
                  close();
                  artistPage(album.artist);
                }}
              >
                <Text numberOfLines={1} style={{ fontSize: 21, letterSpacing: -0.4, color: "#fffe" }}>
                  {album.artist.name}
                </Text>
              </Tap>
            </View>
            <Button
              title={favorite ? "Remover dos favoritos" : "Favoritar música"}
              name={favorite ? "star" : "star-outline"}
              color={favorite ? blue : "white"}
              size={24}
              onPress={() => a.toggle("favorites", track.id)}
            />
            <Button
              title="Mais opções"
              name="ellipsis-horizontal"
              onPress={() => menu(track, openAlbum)}
            />
          </View>
          <View>
            <Slider
              accessibilityLabel="Posição na música"
              style={{ height: 32, marginHorizontal: -4 }}
              tapToSeek
              value={time}
              maximumValue={duration}
              disabled={!status.isLoaded}
              minimumTrackTintColor="#fffd"
              maximumTrackTintColor="#ffffff45"
              thumbTintColor="transparent"
              thumbSize={7}
              onValueChange={setPreview}
              onSlidingComplete={(v) => {
                setPreview(null);
                a.seek(v);
              }}
            />
            <View style={spread}>
              <Text style={timing}>{clock(time)}</Text>
              <Text style={timing}>−{clock(Math.max(0, duration - time))}</Text>
            </View>
          </View>
          <View style={[spread, { paddingHorizontal: "10%" }]}>
            <Button name="play-back" title="Anterior" size={33} onPress={a.previous} />
            <TogglePlay size={40} style={{ height: 54, width: 60 }} />
            <Button name="play-forward" title="Próxima" size={33} onPress={a.next} />
          </View>
          <View style={[row, { gap: 9 }]}>
            <Icon name="volume-low" color={faint} size={14} />
            <Slider
              accessibilityLabel="Volume do player"
              maximumValue={1}
              value={volume}
              minimumTrackTintColor="#ffffffbf"
              maximumTrackTintColor="#ffffff3c"
              thumbTintColor="transparent"
              thumbSize={7}
              tapToSeek
              onValueChange={(v) => {
                setVolume(v);
                a.volume(v);
              }}
              onSlidingComplete={a.volume}
              style={{ flex: 1, height: 36 }}
            />
            <Icon name="volume-high" color={faint} size={17} />
          </View>
          <View style={[spread, { paddingHorizontal: "6%" }]}>
            <Button
              title="Aleatório"
              name="shuffle"
              color={a.queue.random ? blue : faint}
              onPress={a.toggleShuffle}
            />
            <Button
              title="Repetir faixa"
              name="repeat"
              color={a.repeat ? blue : faint}
              onPress={() => a.repeatOne(!a.repeat)}
            />
            <Button
              title="Fila"
              name="list"
              color={showQueue ? blue : faint}
              onPress={() => setQueue(!showQueue)}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
