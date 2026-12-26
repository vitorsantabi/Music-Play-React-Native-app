import { View, Text } from "react-native";
import { ImageBackground } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Screen } from "@/components/Shelves";
import { Icon, Tap, Header, label, row } from "@/components/UI";
import { tracks, artists, forArtist } from "@/data/catalog";
import { useAudio } from "@/contexts/AudioContext";
export default function Radio() {
  const a = useAudio();
  return (
    <Screen title="Rádio">
      <Header title="Estações da sua coleção" />
      {["Todas as músicas", "Pop", "Alternativo", "Dance"].map((name, i) => (
        <Tap
          key={name}
          style={{ marginHorizontal: 20, marginBottom: 12, borderRadius: 17, overflow: "hidden" }}
          onPress={() => a.playMix(i ? tracks.filter((t) => t.album.genre === name) : tracks)}
        >
          <ImageBackground
            source={artists[[0, 2, 1, 4][i]].hero}
            contentPosition="center"
            style={{ height: 152 }}
          >
            <LinearGradient
              colors={["#0002", "#000c"]}
              style={[row, { flex: 1, alignItems: "flex-end", padding: 19 }]}
            >
              <View style={{ flex: 1 }}>
                <Icon name="radio" size={25} />
                <Text style={{ color: "white", fontWeight: "700", fontSize: 25 }}>{name}</Text>
              </View>
              <Icon name="play" size={32} />
            </LinearGradient>
          </ImageBackground>
        </Tap>
      ))}
      <Header title="Por artista" />
      {artists.map((item) => (
        <Tap
          key={item.id}
          onPress={() => a.playMix(forArtist(item))}
          style={[row, { padding: 16, marginHorizontal: 5, gap: 12 }]}
        >
          <Icon name="shuffle" />
          <Text style={label}>{item.name}</Text>
        </Tap>
      ))}
    </Screen>
  );
}
