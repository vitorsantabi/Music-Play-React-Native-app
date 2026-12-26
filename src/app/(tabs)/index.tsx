import { Albums, Artists, Highlights, Screen } from "@/components/Shelves";
import { Header, collection } from "@/components/UI";
import { tracks, albums, fresh } from "@/data/catalog";
import { useAudio } from "@/contexts/AudioContext";

export default function Home() {
  const { library } = useAudio();
  const recent = [
    ...new Set(library.recent.flatMap((id) => tracks.find((t) => t.id === id)?.album ?? [])),
  ];
  return (
    <Screen title="Início" profile>
      <Header title="Mais relevantes pra você" />
      <Highlights />
      <Header
        title={recent.length ? "Reproduções recentes" : "Álbuns em destaque"}
        onPress={() => collection(recent.length ? "recent" : "albums")}
      />
      <Albums
        items={
          recent.length
            ? recent
            : [albums[1], albums[3], albums[5], ...albums.filter((_, i) => ![1, 3, 5].includes(i))]
        }
      />
      <Header title="Artistas" />
      <Artists />
      <Header title="Pop" />
      <Albums items={fresh.filter((a) => a.genre === "Pop")} />
      <Header title="Alternativo" />
      <Albums items={fresh.filter((a) => a.genre === "Alternativo")} />
    </Screen>
  );
}
