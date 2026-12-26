import { useEventListener } from "expo";
import { setAudioModeAsync, useAudioPlayer, type AudioPlayer } from "expo-audio";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import { albums, tracks, forAlbum, type Track } from "@/data/catalog";
import { advance, makeQueue, playNext, type Queue, shuffle } from "@/data/queue";

const storageKey = "music-plus.library.v1";
const empty = {
  favorites: [] as string[],
  saved: [] as string[],
  following: [] as string[],
  recent: [] as string[],
};
type Library = typeof empty;
const initial = forAlbum(albums[3]);

// AudioPlayer exposes its native mixer as a writable property.
function adjustVolume(player: AudioPlayer, value: number) {
  player.volume = value;
}

function usePlayback() {
  const player = useAudioPlayer(null, { updateInterval: 300 });
  const [library, setLibrary] = useState(empty);
  const [hydrated, setHydrated] = useState(false);
  const [expanded, expand] = useState(false);
  const [repeat, repeatOne] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [queue, setQueue] = useState(() => makeQueue(initial, initial[0]));
  const latest = useRef(queue);
  const loaded = useRef(false);
  const current = queue.order[queue.index];

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true }).catch(console.warn);
    let active = true;
    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (!raw || !active) return;
        const data = JSON.parse(raw);
        if (!Object.keys(empty).every((k) => Array.isArray(data[k]))) return;
        setLibrary(data);
        const last = tracks.find((t) => t.id === data.recent[0]);
        if (last && !loaded.current) {
          const restored = makeQueue(forAlbum(last.album), last);
          latest.current = restored;
          setQueue(restored);
        }
      })
      .catch(console.warn)
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(storageKey, JSON.stringify(library)).catch(console.warn);
  }, [library, hydrated]);

  function toggle(key: Exclude<keyof Library, "recent">, id: string) {
    setLibrary((l) => ({
      ...l,
      [key]: l[key].includes(id) ? l[key].filter((item) => item !== id) : [id, ...l[key]],
    }));
  }
  function change(q: Queue) {
    latest.current = q;
    setQueue(q);
  }
  function failed() {
    if (!loaded.current) return;
    loaded.current = false;
    setPlaying(false);
    Alert.alert("Não foi possível tocar a faixa", "Tente novamente ou avance para a próxima música.");
  }
  function start(q: Queue) {
    const song = q.order[q.index];
    change(q);
    loaded.current = true;
    try {
      player.replace(song.source);
      player.play();
      setLibrary((l) => ({
        ...l,
        recent: [song.id, ...l.recent.filter((id) => id !== song.id)].slice(0, 60),
      }));
    } catch {
      failed();
    }
  }
  function play(list: Track[], song = list[0], random = false) {
    if (song && list.includes(song)) start(makeQueue(list, song, random));
  }
  function playMix(list: Track[]) {
    if (list.length) play(list, shuffle(list)[0], true);
  }
  function pauseOrResume() {
    if (!loaded.current) start(latest.current);
    else if (player.playing) player.pause();
    else player.play();
  }
  function next() {
    start(advance(latest.current, 1));
  }
  function previous() {
    start(advance(latest.current, -1));
  }
  function jump(index: number) {
    if (latest.current.order[index]) start({ ...latest.current, index });
  }
  function enqueue(t: Track) {
    change(playNext(latest.current, t));
  }
  function toggleShuffle() {
    const q = latest.current;
    change(makeQueue(q.original, q.order[q.index], !q.random));
  }
  useEventListener(player, "playbackStatusUpdate", (s) => {
    if (s.error) {
      failed();
      return;
    }
    setPlaying(s.playing);
    if (s.didJustFinish && loaded.current) {
      if (repeat) start(latest.current);
      else next();
    }
  });
  function seek(seconds: number) {
    if (player.isLoaded)
      player.seekTo(Math.max(0, Math.min(seconds, player.duration))).catch(console.warn);
  }
  return {
    player,
    queue,
    current,
    playing,
    expanded,
    expand,
    play,
    playMix,
    pauseOrResume,
    next,
    previous,
    jump,
    enqueue,
    toggleShuffle,
    repeat,
    repeatOne,
    seek,
    volume: (v: number) => adjustVolume(player, v),
    library,
    toggle,
  };
}

const AudioContext = createContext<ReturnType<typeof usePlayback> | null>(null);
export function AudioProvider({ children }: React.PropsWithChildren) {
  const value = usePlayback();
  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}
export function useAudio() {
  const value = useContext(AudioContext);
  if (!value) throw Error("AudioProvider ausente");
  return value;
}
