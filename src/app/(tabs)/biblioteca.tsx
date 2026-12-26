import { View, Text } from "react-native";
import { Albums, Artists, Screen } from "@/components/Shelves";
import { Header, Tap, Icon, blue, line, muted, row, collection } from "@/components/UI";
import { artists, albums } from "@/data/catalog";
import { useAudio } from "@/contexts/AudioContext";
export default function Library() {
  const { library } = useAudio();
  const saved = albums.filter((a) => library.saved.includes(a.id));
  const following = artists.filter((a) => library.following.includes(a.id));
  return (
    <Screen title="Biblioteca">
      <View style={{ marginTop: 20, marginHorizontal: 20 }}>
        {(
          [
            ["favorites", "star", "Músicas favoritas"],
            ["songs", "musical-note", "Músicas"],
            ["albums", "albums", "Álbuns"],
            ["recent", "time", "Histórico"],
          ] as const
        ).map(([key, icon, title]) => (
          <Tap
            key={key}
            onPress={() => collection(key)}
            style={[row, { gap: 14, height: 55, borderBottomWidth: 0.5, borderColor: line }]}
          >
            <Icon name={icon} color={blue} />
            <Text style={{ color: "white", flex: 1, fontSize: 20 }}>{title}</Text>
            <Icon name="chevron-forward" color={muted} size={15} />
          </Tap>
        ))}
      </View>
      {saved.length > 0 && (
        <>
          <Header title="Álbuns salvos" />
          <Albums items={saved} />
        </>
      )}
      {following.length > 0 && (
        <>
          <Header title="Artistas favoritos" />
          <Artists items={following} />
        </>
      )}
      <Header title="Artistas" />
      <Artists />
      <Header title="Todos os álbuns" />
      <Albums items={albums} />
    </Screen>
  );
}
