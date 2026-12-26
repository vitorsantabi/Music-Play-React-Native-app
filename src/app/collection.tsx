import { Text, FlatList, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { albums, tracks } from "@/data/catalog";
import { Top, SongRow, AlbumRow, sub, Button, blue, row } from "@/components/UI";
import { useAudio } from "@/contexts/AudioContext";
export default function Collection() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = useAudio(),
    insets = useSafeAreaInsets();
  const all = id === "albums",
    fav = id === "favorites";
  const ids = fav ? a.library.favorites : a.library.recent;
  const list = id === "songs" ? tracks : ids.flatMap((key) => tracks.find((t) => t.id === key) ?? []);
  const title = all ? "Álbuns" : fav ? "Músicas favoritas" : id === "songs" ? "Músicas" : "Histórico";
  return (
    <View style={{ flex: 1 }}>
      <Top title={title} />
      <View style={[row, { marginTop: insets.top + 61, marginHorizontal: 20, marginBottom: 12 }]}>
        <Text style={{ flex: 1, color: "white", fontWeight: "700", fontSize: 29, letterSpacing: -0.7 }}>
          {title}
        </Text>
        {!all && list.length > 0 && (
          <Button
            title="Reproduzir em modo aleatório"
            name="shuffle"
            color={blue}
            onPress={() => a.playMix(list)}
          />
        )}
      </View>
      {all ? (
        <FlatList
          data={albums}
          contentContainerStyle={{ paddingBottom: 120 }}
          renderItem={({ item }) => <AlbumRow album={item} />}
        />
      ) : (
        <FlatList
          data={list}
          contentContainerStyle={{ paddingBottom: 120 }}
          renderItem={({ item }) => <SongRow song={item} onPress={() => a.play(list, item)} />}
          ListEmptyComponent={
            <Text style={{ ...sub, marginHorizontal: 20 }}>
              {fav
                ? "Toque na estrela do player para guardar suas músicas aqui."
                : "As músicas que você ouvir vão aparecer aqui."}
            </Text>
          }
        />
      )}
    </View>
  );
}
