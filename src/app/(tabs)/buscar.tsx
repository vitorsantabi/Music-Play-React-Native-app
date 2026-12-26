import { useState } from "react";
import { View, TextInput, Text, Keyboard } from "react-native";
import { Artists, Screen } from "@/components/Shelves";
import { SongRow, AlbumRow, Icon, Header, row, muted, Button, sub } from "@/components/UI";
import { tracks, artists, albums, fold } from "@/data/catalog";
import { useAudio } from "@/contexts/AudioContext";
export default function Search() {
  const [text, set] = useState("");
  const a = useAudio(),
    query = fold(text);
  const people = artists.filter((t) => fold(t.name).includes(query));
  const discs = albums.filter((t) => fold(t.title + " " + t.artist.name).includes(query));
  const results = tracks.filter((t) =>
    fold(t.title + " " + t.album.artist.name + " " + t.album.title).includes(query),
  );
  return (
    <Screen title="Buscar">
      <View
        style={[
          row,
          {
            marginHorizontal: 20,
            borderRadius: 14,
            marginTop: 15,
            backgroundColor: "#202023",
            height: 45,
            paddingLeft: 12,
            gap: 7,
          },
        ]}
      >
        <Icon name="search" color={muted} size={18} />
        <TextInput
          accessibilityLabel="Buscar no catálogo"
          placeholder="Artistas, músicas e álbuns"
          autoCorrect={false}
          value={text}
          onChangeText={set}
          placeholderTextColor={muted}
          style={{ flex: 1, color: "white", fontSize: 17, height: 45 }}
          returnKeyType="search"
        />
        {!!text && <Button name="close" size={15} title="Limpar busca" onPress={() => set("")} />}
      </View>
      {people.length > 0 && (
        <>
          <Header title="Artistas" />
          <Artists items={people} />
        </>
      )}
      {query && results.length > 0 ? (
        <>
          <Header title="Músicas" />
          {results.map((song) => (
            <SongRow
              key={song.id}
              song={song}
              onPress={() => {
                Keyboard.dismiss();
                a.play(results, song);
              }}
            />
          ))}
        </>
      ) : null}
      {discs.length > 0 && (
        <>
          <Header title="Álbuns" />
          {discs.map((album) => (
            <AlbumRow key={album.id} album={album} />
          ))}
        </>
      )}
      {!people.length && !discs.length && !results.length && (
        <Text style={{ ...sub, textAlign: "center", margin: 30 }}>Nenhum resultado para “{text}”</Text>
      )}
    </Screen>
  );
}
