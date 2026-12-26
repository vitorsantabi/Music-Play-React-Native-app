import { Alert, ScrollView, Text, View, useWindowDimensions, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, Redirect } from "expo-router";
import { artists, fresh, forAlbum, forArtist } from "@/data/catalog";
import { useAudio } from "@/contexts/AudioContext";
import { Header, Top, Button, Tap, SongRow, albumPage, blue, row, sub, Art } from "@/components/UI";
import { Albums, Artists } from "@/components/Shelves";

export default function ArtistScreen() {
  const { artist: id } = useLocalSearchParams<{ artist: string }>();
  const a = useAudio();
  const { width, height } = useWindowDimensions();
  const artist = artists.find((v) => v.id === id);
  if (!artist) return <Redirect href="/" />;
  const list = forArtist(artist),
    discs = fresh.filter((d) => d.artist === artist),
    latest = discs[0];
  const favorite = a.library.following.includes(id);
  const toggle = () => a.toggle("following", id);
  const info = () => Alert.alert(artist.name, artist.bio);
  const menu = () =>
    Alert.alert(artist.name, discs.length + " álbuns · " + list.length + " músicas", [
      { text: "Reproduzir em ordem aleatória", onPress: () => a.playMix(list) },
      { text: favorite ? "Remover dos favoritos" : "Adicionar aos favoritos", onPress: toggle },
      { text: "Cancelar", style: "cancel" },
    ]);
  const saved = a.library.saved.includes(latest.id);
  const active =
    a.queue.original.length === list.length &&
    a.current.album.artist === artist &&
    a.queue.original.every((t) => t.album.artist === artist);
  const same = active && a.playing;
  const circle = {
    backgroundColor: "#ffffff13",
    borderWidth: 1,
    borderColor: "#ffffff0c",
    borderRadius: 30,
  };
  const picks = discs.flatMap((d) => forAlbum(d).slice(0, 3));
  return (
    <View style={{ flex: 1, backgroundColor: artist.color }}>
      <Top title={artist.name} menu={menu} />
      <ScrollView contentContainerStyle={{ paddingBottom: 125 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: Math.min(width * 1.12, height * 0.58) }}>
          <Image source={artist.hero} contentFit="cover" style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={["#0004", "transparent", "transparent", artist.color]}
            locations={[0, 0.3, 0.62, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View style={{ marginTop: -61, alignItems: "center" }}>
          <Text
            style={{
              color: "white",
              fontSize: 36,
              letterSpacing: -1,
              fontWeight: "700",
              textShadowColor: "#0004",
              textShadowRadius: 12,
            }}
          >
            {artist.name}
          </Text>
          <View style={[row, { gap: 24, marginTop: 14, marginBottom: 23 }]}>
            <Button name="information" title="Sobre" style={circle} onPress={info} />
            <Button
              name={same ? "pause" : "play"}
              size={34}
              color={artist.color}
              title={same ? "Pausar" : "Reproduzir"}
              style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: "white" }}
              onPress={() => (active ? a.pauseOrResume() : a.play(list))}
            />
            <Button
              name="star"
              title={favorite ? "Remover dos favoritos" : "Favoritar artista"}
              color={favorite ? blue : "white"}
              style={circle}
              onPress={toggle}
            />
          </View>
        </View>
        <View
          style={[
            row,
            {
              marginHorizontal: 20,
              padding: 12,
              gap: 10,
              backgroundColor: "#ffffff17",
              borderRadius: 25,
              borderWidth: 1,
              borderColor: "#ffffff1c",
            },
          ]}
        >
          <Tap onPress={() => albumPage(latest)} style={[row, { flex: 1, gap: 12 }]}>
            <Art source={latest.image} size={Math.min(98, width * 0.24)} radius={12} />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={sub}>Álbum · {latest.year}</Text>
              <Text numberOfLines={2} style={{ fontWeight: "600", color: "white", fontSize: 15 }}>
                {latest.title}
              </Text>
              <Text style={sub}>{forAlbum(latest).length} músicas</Text>
            </View>
          </Tap>
          <Button
            title={saved ? "Remover dos salvos" : "Salvar álbum"}
            name={saved ? "checkmark" : "add"}
            style={{ ...circle, width: 35, height: 35 }}
            color={saved ? blue : "white"}
            onPress={() => a.toggle("saved", latest.id)}
          />
        </View>
        <Header title="Músicas em destaque" />
        {picks.map((song) => (
          <SongRow song={song} key={song.id} onPress={() => a.play(picks, song)} />
        ))}
        <Header title="Álbuns" />
        <Albums items={discs} years />
        <Header title="Sobre" />
        <Text style={{ color: "#ffffffca", fontSize: 16, lineHeight: 23, marginHorizontal: 20 }}>
          {artist.bio}
        </Text>
        <Header title="Outros artistas" />
        <Artists items={artists.filter((t) => t !== artist)} />
      </ScrollView>
    </View>
  );
}
