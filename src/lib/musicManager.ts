export interface MusicTrack {
  id: string;
  title: string;
  src: string;
}

export interface MusicSnapshot {
  enabled: boolean;
  playing: boolean;
  started: boolean;
  track: MusicTrack;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'space-wars',
    title: 'Space Wars (Nu Club Acid Edit)',
    src: '/music/space-wars-nu-club-acid-edit.mp3',
  },
  { id: 'excessive', title: 'Excessive', src: '/music/excessive.mp3' },
  { id: 'over-isolating', title: 'Over Isolating', src: '/music/over-isolating.mp3' },
  { id: 'over', title: 'Over', src: '/music/over.mp3' },
  { id: 'dark-disco', title: 'Dark Disco', src: '/music/dark-disco.mp3' },
];

const MUSIC_ENABLED_KEY = 'asymmetric-war.music-enabled';
export const MUSIC_AUDIO_ELEMENT_ID = 'asymmetric-war-music-player';
const RANDOM_TRACK_INDICES = MUSIC_TRACKS.slice(1).map((_, index) => index + 1);

export const buildRandomMusicCycle = (
  currentIndex: number,
  random: () => number = Math.random,
): number[] => {
  const cycle = [...RANDOM_TRACK_INDICES];
  for (let index = cycle.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [cycle[index], cycle[swapIndex]] = [cycle[swapIndex], cycle[index]];
  }

  if (cycle.length > 1 && cycle[0] === currentIndex) {
    [cycle[0], cycle[1]] = [cycle[1], cycle[0]];
  }
  return cycle;
};

class MusicManager {
  private audio: HTMLAudioElement | null = null;
  private playRequest: Promise<void> | null = null;
  private currentIndex = 0;
  private randomCycle: number[] = [];
  private listeners = new Set<(snapshot: MusicSnapshot) => void>();
  private started = false;
  private enabled = true;
  private playing = false;

  constructor() {
    if (typeof window === 'undefined') return;
    try {
      this.enabled = window.localStorage.getItem(MUSIC_ENABLED_KEY) !== 'false';
    } catch {
      this.enabled = true;
    }
  }

  public getSnapshot = (): MusicSnapshot => ({
    enabled: this.enabled,
    playing: this.playing,
    started: this.started,
    track: MUSIC_TRACKS[this.currentIndex],
  });

  public subscribe = (listener: (snapshot: MusicSnapshot) => void) => {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => { this.listeners.delete(listener); };
  };

  public start = async () => {
    if (!this.started) {
      this.started = true;
      this.currentIndex = 0;
      this.randomCycle = [];
      this.loadCurrentTrack();
    }
    if (this.enabled) await this.playCurrentTrack();
    this.emit();
  };

  public toggle = async () => {
    this.enabled = !this.enabled;
    this.persistEnabled();

    if (!this.enabled) {
      this.audio?.pause();
      this.playing = false;
      this.emit();
      return;
    }

    if (!this.started) {
      await this.start();
      return;
    }

    await this.playCurrentTrack();
    this.emit();
  };

  public next = async () => {
    if (!this.started) {
      await this.start();
      return;
    }

    if (this.randomCycle.length === 0) {
      this.randomCycle = buildRandomMusicCycle(this.currentIndex);
    }
    this.currentIndex = this.randomCycle.shift() ?? 1;
    this.loadCurrentTrack();
    if (this.enabled) await this.playCurrentTrack();
    this.emit();
  };

  private ensureAudio() {
    if (this.audio || typeof document === 'undefined') return;

    const existing = document.getElementById(MUSIC_AUDIO_ELEMENT_ID);
    if (existing instanceof HTMLAudioElement) {
      this.audio = existing;
    } else {
      this.audio = document.createElement('audio');
      this.audio.id = MUSIC_AUDIO_ELEMENT_ID;
      this.audio.hidden = true;
      this.audio.setAttribute('aria-hidden', 'true');
      document.body.appendChild(this.audio);
    }

    this.audio.preload = 'metadata';
    this.audio.volume = 0.32;
    this.audio.addEventListener('ended', () => { void this.next(); });
    this.audio.addEventListener('play', () => {
      this.playing = true;
      this.emit();
    });
    this.audio.addEventListener('pause', () => {
      this.playing = false;
      this.emit();
    });
  }

  private loadCurrentTrack() {
    this.ensureAudio();
    if (!this.audio) return;
    this.audio.src = MUSIC_TRACKS[this.currentIndex].src;
    this.audio.dataset.trackIndex = String(this.currentIndex);
    this.audio.load();
  }

  private async playCurrentTrack() {
    this.ensureAudio();
    if (!this.audio) return;
    if (!this.audio.src) this.loadCurrentTrack();
    if (!this.audio.paused) {
      this.playing = true;
      return;
    }
    if (this.playRequest) return this.playRequest;

    this.playRequest = this.audio.play()
      .then(() => { this.playing = true; })
      .catch(() => {
        // A later user interaction with MUSIC ON will retry if autoplay was blocked.
        this.playing = false;
      })
      .finally(() => { this.playRequest = null; });
    return this.playRequest;
  }

  private persistEnabled() {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(MUSIC_ENABLED_KEY, String(this.enabled));
    } catch {
      // Storage can be disabled without affecting playback.
    }
  }

  private emit() {
    const snapshot = this.getSnapshot();
    this.listeners.forEach((listener) => listener(snapshot));
  }
}

declare global {
  interface Window {
    __asymmetricWarMusicManager?: MusicManager;
  }
}

export const music = typeof window === 'undefined'
  ? new MusicManager()
  : (window.__asymmetricWarMusicManager ??= new MusicManager());
