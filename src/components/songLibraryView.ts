import { getLibrarySongs, type LibrarySongEntry } from '../content/curriculum';
import { mountPracticeView } from './practiceView';

export interface SongLibraryViewOptions {
  container: HTMLElement;
  reviewedSongs: Record<string, boolean>;
  onToggleReviewed: (songKey: string) => void;
  onOpenNode: (unitId: string, nodeId: string, pageId?: string) => void;
}

type FilterMode = 'all' | 'unreviewed' | 'reviewed';

export function mountSongLibraryView(options: SongLibraryViewOptions): {
  destroy: () => void;
  updateReviewed: (nextReviewed: Record<string, boolean>) => void;
} {
  const { container, onToggleReviewed, onOpenNode } = options;
  const allSongs = getLibrarySongs();

  let reviewedMap = { ...options.reviewedSongs };
  let filterMode: FilterMode = 'all';
  let selectedSongKey: string = allSongs[0]?.key ?? '';
  let selectedVersionIdx = 0;
  let activePlayerCleanup: (() => void) | null = null;

  function clearPlayer(): void {
    if (activePlayerCleanup) {
      activePlayerCleanup();
      activePlayerCleanup = null;
    }
  }

  function getFilteredSongs(): LibrarySongEntry[] {
    if (filterMode === 'reviewed') {
      return allSongs.filter((s) => Boolean(reviewedMap[s.key]));
    }
    if (filterMode === 'unreviewed') {
      return allSongs.filter((s) => !reviewedMap[s.key]);
    }
    return allSongs;
  }

  function getSelectedSong(filtered: LibrarySongEntry[]): LibrarySongEntry | undefined {
    return filtered.find((s) => s.key === selectedSongKey) ?? filtered[0] ?? allSongs[0];
  }

  container.innerHTML = `
    <div class="library-layout">
      <section class="library-list-pane" aria-label="曲目列表">
        <div class="library-list-head">
          <span class="library-reviewed-count" data-reviewed-count></span>
          <div class="library-filters" role="tablist" aria-label="筛选状态">
            <button type="button" class="filter-pill is-active" data-filter="all">全部</button>
            <button type="button" class="filter-pill" data-filter="unreviewed">未听审</button>
            <button type="button" class="filter-pill" data-filter="reviewed">已听审</button>
          </div>
        </div>
        <div class="library-song-list" data-song-list></div>
      </section>

      <section class="library-preview-pane" aria-label="曲目试听预览">
        <div class="library-preview-bar" data-preview-bar></div>
        <div class="library-player-host" data-player-host></div>
      </section>
    </div>
  `;

  const reviewedCountEl = container.querySelector('[data-reviewed-count]') as HTMLSpanElement;
  const songListEl = container.querySelector('[data-song-list]') as HTMLDivElement;
  const previewBarEl = container.querySelector('[data-preview-bar]') as HTMLDivElement;
  const playerHostEl = container.querySelector('[data-player-host]') as HTMLDivElement;

  container.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = (btn.dataset.filter as FilterMode) ?? 'all';
      if (next === filterMode) return;
      filterMode = next;
      container.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.filter === filterMode);
      });
      renderListAndMaybePlayer(false);
    });
  });

  function renderSongList(filtered: LibrarySongEntry[], activeSong?: LibrarySongEntry): void {
    const reviewedCount = allSongs.filter((s) => Boolean(reviewedMap[s.key])).length;
    reviewedCountEl.textContent = `已听审 ${reviewedCount}/${allSongs.length}`;

    songListEl.innerHTML = '';
    if (filtered.length === 0) {
      songListEl.innerHTML = `<div class="library-empty">暂无匹配曲目</div>`;
      return;
    }

    for (const song of filtered) {
      const isReviewed = Boolean(reviewedMap[song.key]);
      const isActive = activeSong?.key === song.key;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `library-song-item${isActive ? ' is-active' : ''}${isReviewed ? ' is-reviewed' : ''}`;
      btn.innerHTML = `
        <div class="library-song-top">
          <span class="library-song-title">${song.songTitle}</span>
          <span class="library-review-dot" aria-label="${isReviewed ? '已听审' : '未听审'}">${isReviewed ? '✓' : ''}</span>
        </div>
        <div class="library-song-meta">
          <span>${song.unitCode} · ${song.chapterLabel}</span>
          <span>${song.baseBpm} BPM</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        if (song.key === selectedSongKey) return;
        selectedSongKey = song.key;
        selectedVersionIdx = 0;
        renderListAndMaybePlayer(true);
      });
      songListEl.appendChild(btn);
    }
  }

  function renderPreview(song?: LibrarySongEntry): void {
    clearPlayer();
    if (!song) {
      previewBarEl.innerHTML = '';
      playerHostEl.innerHTML = `<div class="library-empty">请选择曲目</div>`;
      return;
    }

    const version = song.versions[selectedVersionIdx] ?? song.versions[0];
    const isReviewed = Boolean(reviewedMap[song.key]);

    previewBarEl.innerHTML = `
      <div class="library-version-tabs" role="tablist" aria-label="版本切换"></div>
      <div class="library-preview-actions">
        <label class="review-toggle-label${isReviewed ? ' is-reviewed' : ''}">
          <input type="checkbox" class="review-checkbox" ${isReviewed ? 'checked' : ''} />
          <span>已听审</span>
        </label>
        <button type="button" class="btn btn-ghost btn-jump-node">进入 Node →</button>
      </div>
    `;

    const versionTabsEl = previewBarEl.querySelector('.library-version-tabs') as HTMLDivElement;
    song.versions.forEach((v, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `version-tab-btn${idx === selectedVersionIdx ? ' is-active' : ''}`;
      btn.textContent = v.tabLabel;
      btn.addEventListener('click', () => {
        if (idx === selectedVersionIdx) return;
        selectedVersionIdx = idx;
        renderPreview(song);
      });
      versionTabsEl.appendChild(btn);
    });

    const reviewCb = previewBarEl.querySelector('.review-checkbox') as HTMLInputElement;
    reviewCb.addEventListener('change', () => {
      onToggleReviewed(song.key);
    });

    const jumpBtn = previewBarEl.querySelector('.btn-jump-node') as HTMLButtonElement;
    jumpBtn.addEventListener('click', () => {
      onOpenNode(song.unitId, song.nodeId, version.id);
    });

    const handle = mountPracticeView({
      container: playerHostEl,
      page: version,
      isCompleted: false,
      onToggleTodo: () => {},
      hideHeader: true,
      hideTodoFooter: true,
    });
    activePlayerCleanup = handle.destroy;
  }

  function renderListAndMaybePlayer(reloadPlayer: boolean): void {
    const filtered = getFilteredSongs();
    const activeSong = getSelectedSong(filtered);
    if (activeSong && activeSong.key !== selectedSongKey) {
      selectedSongKey = activeSong.key;
      selectedVersionIdx = 0;
      reloadPlayer = true;
    }
    renderSongList(filtered, activeSong);
    if (reloadPlayer) {
      renderPreview(activeSong);
    }
  }

  renderListAndMaybePlayer(true);

  return {
    updateReviewed(nextReviewed: Record<string, boolean>) {
      reviewedMap = { ...nextReviewed };
      const filtered = getFilteredSongs();
      const activeSong = getSelectedSong(filtered);
      renderSongList(filtered, activeSong);
      const reviewLabel = previewBarEl.querySelector<HTMLElement>('.review-toggle-label');
      const reviewCb = previewBarEl.querySelector<HTMLInputElement>('.review-checkbox');
      if (activeSong && reviewLabel && reviewCb) {
        const checked = Boolean(reviewedMap[activeSong.key]);
        reviewCb.checked = checked;
        reviewLabel.classList.toggle('is-reviewed', checked);
      }
    },
    destroy() {
      clearPlayer();
    },
  };
}
