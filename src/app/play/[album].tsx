import { Alert, ScrollView, Text, View, useWindowDimensions, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, Redirect } from "expo-router";
import { useAudio } from "@/contexts/AudioContext";
import { albums, forAlbum } from "@/data/catalog";
import {
  Top,
  Button,
  Icon,
  Tap,
  SongRow,
  artistPage,
  blue,
  row,
  center,
  sub,
  line,
  Header,
} from "@/components/UI";
import { Albums } from "@/components/Shelves";

export default function AlbumScreen() {
  const params = useLocalSearchParams<{ album: string }>();
  const a = useAudio();
  const { width, height } = useWindowDimensions();
  const album = albums.find((d) => d.id === params.album);
  if (!album) return <Redirect href="/" />;
  const list = forAlbum(album);
  const saved = a.library.saved.includes(album.id);
  const same =
    a.queue.original.length === list.length && list.every((t, i) => t === a.queue.original[i]);
  const playing = same && a.playing;
  const save = () => a.toggle("saved", album.id);
  const menu = () =>
    Alert.alert(album.title, album.artist.name, [
      { text: saved ? "Remover dos salvos" : "Salvar álbum", onPress: save },
      { text: "Ver artista", onPress: () => artistPage(album.artist) },
      { text: "Cancelar", style: "cancel" },
    ]);
  const h = Math.min(width * 1.05, height * 0.55);
  const circle = { backgroundColor: "#ffffff18", width: 49, height: 49, borderRadius: 25 };
  return (
    <View style={{ flex: 1, backgroundColor: "#101011" }}>
      <Top title={album.title + " — " + album.artist.name} menu={menu} />
      <ScrollView contentContainerStyle={{ paddingBottom: 132 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: h }}>
          <Image
            allowDownscaling={false}
            source={album.image}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <LinearGradient
            style={StyleSheet.absoluteFill}
            locations={[0, 0.26, 0.59, 0.85, 1]}
            colors={["#0004", "transparent", "transparent", "#101011a0", "#101011"]}
          />
        </View>
        <View style={{ marginTop: -54, alignItems: "center", paddingHorizontal: 19 }}>
          <Text
            style={{
              color: "white",
              textAlign: "center",
              fontWeight: "700",
              fontSize: 23,
              letterSpacing: -0.55,
            }}
          >
            {album.title}
          </Text>
          <Tap onPress={() => artistPage(album.artist)} style={{ paddingVertical: 4 }}>
            <Text style={{ color: "white", fontSize: 20 }}>{album.artist.name}</Text>
          </Tap>
          <Text style={{ ...sub, fontWeight: "500" }}>
            {album.genre} · {album.year} · {list.length} músicas
          </Text>
          <View style={[row, { marginVertical: 21, gap: 15 }]}>
            <Button
              name="shuffle"
              title="Ordem aleatória"
              color={same && a.queue.random ? blue : "white"}
              onPress={() => a.playMix(list)}
              style={circle}
            />
            <Tap
              onPress={() => (same ? a.pauseOrResume() : a.play(list))}
              style={[
                row,
                center,
                { backgroundColor: "white", height: 49, width: 164, gap: 5, borderRadius: 32 },
              ]}
            >
              <Icon name={playing ? "pause" : "play"} color="#151515" size={16} />
              <Text style={{ fontSize: 16, fontWeight: "600" }}>
                {playing ? "Pausar" : same && a.library.recent.length ? "Continuar" : "Reproduzir"}
              </Text>
            </Tap>
            <Button
              name={saved ? "checkmark" : "add"}
              color={saved ? blue : "white"}
              title={saved ? "Remover dos salvos" : "Salvar álbum"}
              onPress={save}
              style={circle}
            />
          </View>
        </View>
        <View
          style={{ height: StyleSheet.hairlineWidth, backgroundColor: line, marginHorizontal: 20 }}
        />
        {list.map((song, i) => (
          <SongRow
            key={song.id}
            number={i + 1}
            song={song}
            onPress={() => (song === a.current && same ? a.pauseOrResume() : a.play(list, song))}
          />
        ))}
        <Text style={{ ...sub, marginHorizontal: 20, marginTop: 15 }}>
          {list.length} músicas, {Math.round(list.reduce((n, t) => n + t.seconds, 0) / 60)} minutos
        </Text>
        <Header title={"Mais de " + album.artist.name} onPress={() => artistPage(album.artist)} />
        <Albums years items={albums.filter((t) => t !== album && t.artist === album.artist)} />
      </ScrollView>
    </View>
  );
}
