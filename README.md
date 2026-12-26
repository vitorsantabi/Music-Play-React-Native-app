# Music+

Player de música em React Native 0.88 e Expo SDK 58. O catálogo local reúne 135 faixas de 10 álbuns e 5 artistas. As telas usam as capas dos discos, controles sobre vidro e navegação em português.

## Music+ no iPhone

| Início | Player |
| --- | --- |
| <img src="docs/screenshots/Inicio.png" width="320" alt="Início com favoritos e álbuns recentes"> | <img src="docs/screenshots/Player.png" width="320" alt="Player em tela cheia com a capa de The Family Jewels"> |

Capturas do iPhone 13 mini no Expo Go.

## Executar

Com Node.js 24 ou 26, npm e o simulador do Xcode instalado, execute na raiz do projeto

```sh
npm ci
npm run ios
```

Para iniciar o Metro e escolher outro dispositivo, use `npm start`. Para o emulador do Android, use `npm run android`. No Expo Go use uma versão compatível com o SDK 58. Durante o desenvolvimento, mantenha o Metro ativo para servir os arquivos locais.

## Reprodução

- **Início** mostra destaques e passa a exibir o histórico depois da primeira reprodução.
- **Novidades** organiza os discos locais por ano. **Rádio** embaralha as faixas do catálogo por artista ou gênero.
- **Biblioteca** reúne os favoritos, os álbuns salvos e o histórico. As preferências ficam no aparelho.
- **Buscar** encontra álbuns, artistas e músicas com ou sem acentos.
- Toque na capa do miniplayer para abrir o player. Toque no título para ver o álbum ou no nome do artista para abrir o perfil.
- Arraste a barra superior de tempo ou toque em um ponto dela. A segunda barra controla o volume do player.
- Use a estrela para favoritar uma faixa. Use o menu de uma música para colocá-la a seguir. Na fila, o modo aleatório percorre todas as faixas antes de reiniciar. A repetição mantém a música atual.

## Verificação

```sh
npm test
npm run typecheck
npm run lint
npx expo-doctor
```

Os testes conferem o mapeamento dos arquivos, a ordem da fila, o modo aleatório, a inserção da próxima faixa e a busca sem acentos.

## Código e mídias

- `src/app` contém as abas e as rotas de artista, álbum e coleção.
- `src/data/catalog.ts` centraliza os metadados. Cada faixa referencia um arquivo em `src/albuns`.
- `src/contexts/AudioContext.tsx` controla uma instância do expo-audio. A ordem de reprodução fica em `src/data/queue.ts`.
- `src/images/hd` contém capas de 1800 × 1800 pixels, retratos e fotos de perfil. `assets/images/hd` contém ícones e imagens de abertura. Os originais continuam nas pastas de origem.

## Vídeo da versão anterior

https://github.com/user-attachments/assets/8097f803-bc43-40d2-b8df-6ee3436659ed
