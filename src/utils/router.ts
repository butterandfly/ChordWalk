export type TopSection = 'home' | 'daily' | 'catalog' | 'library';

export type AppRoute =
  | { kind: 'daily' }
  | { kind: 'home' }
  | { kind: 'catalog' }
  | { kind: 'library' }
  | { kind: 'unit'; unitId: string }
  | { kind: 'node'; unitId: string; nodeId: string; pageId?: string };

function decodeSegment(seg: string): string | null {
  try {
    return decodeURIComponent(seg);
  } catch {
    return null;
  }
}

export function parseHashRoute(hash: string): AppRoute | null {
  const cleaned = hash.replace(/^#/, '').replace(/^\/+|\/+$/g, '');
  if (!cleaned) return null;

  const rawSegments = cleaned.split('/').filter(Boolean);
  const segments: string[] = [];
  for (const seg of rawSegments) {
    const decoded = decodeSegment(seg);
    if (!decoded) return null;
    segments.push(decoded);
  }

  if (segments.length === 1) {
    if (segments[0] === 'daily') return { kind: 'daily' };
    if (segments[0] === 'home') return { kind: 'home' };
    if (segments[0] === 'catalog') return { kind: 'catalog' };
    if (segments[0] === 'library') return { kind: 'library' };
    return null;
  }

  if (segments.length === 2 && segments[0] === 'unit') {
    return { kind: 'unit', unitId: segments[1] };
  }

  if (segments.length === 4 && segments[0] === 'unit' && segments[2] === 'node') {
    return { kind: 'node', unitId: segments[1], nodeId: segments[3] };
  }

  if (segments.length === 5 && segments[0] === 'unit' && segments[2] === 'node') {
    return { kind: 'node', unitId: segments[1], nodeId: segments[3], pageId: segments[4] };
  }

  return null;
}

export function formatHashRoute(route: AppRoute): string {
  switch (route.kind) {
    case 'daily': return '#/daily';
    case 'home':
      return '#/home';
    case 'catalog':
      return '#/catalog';
    case 'library':
      return '#/library';
    case 'unit':
      return `#/unit/${encodeURIComponent(route.unitId)}`;
    case 'node': {
      const base = `#/unit/${encodeURIComponent(route.unitId)}/node/${encodeURIComponent(route.nodeId)}`;
      return route.pageId ? `${base}/${encodeURIComponent(route.pageId)}` : base;
    }
  }
}

export function navigateToRoute(route: AppRoute, options?: { replace?: boolean }): void {
  const nextHash = formatHashRoute(route);
  if (window.location.hash === nextHash) return;

  if (options?.replace) {
    window.history.replaceState(null, '', nextHash);
  } else {
    window.location.hash = nextHash;
  }
}
