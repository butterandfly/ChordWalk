import { AlphaTabApi, LayoutMode, NotationElement } from '@coderline/alphatab';

const baseUrl = import.meta.env.BASE_URL;

export function mountAlphaTabSnippet(container: HTMLElement, tex: string): () => void {
  const api = new AlphaTabApi(container, {
    core: {
      fontDirectory: `${baseUrl}font/`,
      useWorkers: true,
    },
    display: {
      layoutMode: LayoutMode.Page,
      scale: 0.88,
      stretchForce: 0.85,
    },
    notation: {
      elements: new Map([[NotationElement.BarNumber, false]]),
    },
    player: {
      enablePlayer: false,
      enableCursor: false,
      enableUserInteraction: false,
    },
  });

  api.tex(tex);

  return () => {
    try {
      api.destroy();
    } catch {
      // Ignore cleanup errors if already unmounted
    }
  };
}
