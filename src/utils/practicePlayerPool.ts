import { AlphaTabApi, LayoutMode } from '@coderline/alphatab';

export interface SharedPracticePlayer {
  stageEl: HTMLDivElement;
  api: AlphaTabApi;
  isReady: () => boolean;
}

const baseUrl = import.meta.env.BASE_URL;

let cachedPlayer: SharedPracticePlayer | null = null;
let cachedSoundFontUrl: string | null = null;

export function getSharedPracticePlayer(soundFontUrl: string): SharedPracticePlayer {
  if (cachedPlayer && cachedSoundFontUrl === soundFontUrl) {
    return cachedPlayer;
  }

  if (cachedPlayer) {
    try {
      cachedPlayer.api.stop();
      cachedPlayer.api.destroy();
    } catch {
      // Ignore cleanup errors
    }
    cachedPlayer.stageEl.remove();
    cachedPlayer = null;
  }

  const stageEl = document.createElement('div');
  stageEl.className = 'score-stage';
  stageEl.setAttribute('aria-label', '乐谱画布');

  const hostEl = document.createElement('div');
  hostEl.className = 'alphatab-host';
  stageEl.appendChild(hostEl);

  const api = new AlphaTabApi(hostEl, {
    core: {
      fontDirectory: `${baseUrl}font/`,
      useWorkers: true,
    },
    display: {
      layoutMode: LayoutMode.Page,
      scale: 1.0,
    },
    player: {
      enablePlayer: true,
      enableCursor: true,
      enableUserInteraction: true,
      soundFont: soundFontUrl,
      scrollElement: stageEl,
    },
  });

  let ready = false;
  api.playerReady.on(() => {
    ready = true;
  });

  cachedSoundFontUrl = soundFontUrl;
  cachedPlayer = {
    stageEl,
    api,
    isReady: () => ready || api.isReadyForPlayback,
  };

  return cachedPlayer;
}
