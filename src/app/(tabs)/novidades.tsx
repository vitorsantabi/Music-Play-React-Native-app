import { Header, AlbumRow } from "@/components/UI";
import { Albums, Screen } from "@/components/Shelves";
import { fresh } from "@/data/catalog";
export default function New() {
  return (
    <Screen title="Novidades">
      <Header title="Mais recentes" />
      <Albums items={fresh.slice(0, 4)} years />
      <Header title="Outros lançamentos" />
      {fresh.slice(4).map((album) => (
        <AlbumRow key={album.id} album={album} />
      ))}
    </Screen>
  );
}
