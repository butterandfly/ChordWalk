import {
  CURRICULUM_UNITS,
  findNodeWithUnit,
  getNextRecommendedNode,
  getNodeProgress,
  getUnitById,
  getUnitProgress,
  getUnitSongCount,
  isPageOptional,
} from '../content/curriculum';
import type { LearningNode, LearningUnit, PieceMeta, UserProgress } from '../types/curriculum';

export interface DashboardViewOptions {
  progress: UserProgress;
  onOpenUnit: (unitId: string) => void;
  onOpenNode: (unitId: string, nodeId: string, pageId?: string) => void;
  onUnenrollUnit: (unitId: string) => void;
  onBrowseCatalog: () => void;
}

export interface CatalogViewOptions {
  progress: UserProgress;
  onEnrollAndOpen: (unitId: string) => void;
  onUnenrollUnit: (unitId: string) => void;
  onOpenUnit: (unitId: string) => void;
}

export interface UnitDetailViewOptions {
  unit: LearningUnit;
  progress: UserProgress;
  backLabel: string;
  onBack: () => void;
  onToggleEnroll: (unitId: string) => void;
  onOpenNode: (unitId: string, nodeId: string, pageId?: string) => void;
}

function formatPieceMeta(meta: PieceMeta): string {
  const parts = [meta.keySignature, meta.timeSignature, `${meta.measures} 小节`];
  if (meta.arranger) parts.push(meta.arranger);
  return parts.join(' · ');
}

function getNodeMarkerText(kind: LearningNode['kind'], index: number, isComplete: boolean): string {
  if (isComplete) return '✓';
  switch (kind) {
    case 'warmup':
      return '热';
    case 'exercise':
      return '练';
    case 'overview':
      return '览';
    case 'section':
      return '段';
    case 'transition':
      return '衔';
    case 'performance':
      return '演';
    default:
      return String(index + 1);
  }
}

function getNodeKindLabel(kind: LearningNode['kind']): string {
  switch (kind) {
    case 'warmup':
      return 'Warmup';
    case 'exercise':
      return 'Exercise';
    case 'overview':
      return '导览';
    case 'section':
      return '乐段';
    case 'transition':
      return '衔接';
    case 'performance':
      return '收官';
    default:
      return 'Lesson Node';
  }
}

function createEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  textContent?: string
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (textContent !== undefined) el.textContent = textContent;
  return el;
}

export function renderDashboardView(stage: HTMLElement, opts: DashboardViewOptions): void {
  const { progress, onOpenUnit, onOpenNode, onUnenrollUnit, onBrowseCatalog } = opts;
  const scroll = createEl('div', 'path-scroll');
  const main = createEl('div', 'units-main');
  scroll.appendChild(main);

  const enrolledUnits = progress.enrolledUnitIds
    .map((id) => getUnitById(id))
    .filter((u): u is LearningUnit => Boolean(u));

  if (enrolledUnits.length === 0) {
    const emptyCard = createEl('section', 'content-card empty-state-card');
    const heading = createEl('h2', 'empty-state-title', '暂无正在学习的单元');
    const cta = createEl('button', 'btn btn-primary', '去全部单元挑选 →');
    cta.type = 'button';
    cta.addEventListener('click', onBrowseCatalog);
    emptyCard.append(heading, cta);
    main.appendChild(emptyCard);
    stage.replaceChildren(scroll);
    return;
  }

  // Resume shortcut bar when lastNodeId belongs to an enrolled unit
  if (progress.lastNodeId) {
    const found = findNodeWithUnit(progress.lastNodeId);
    if (
      found &&
      !found.node.comingSoon &&
      progress.enrolledUnitIds.includes(found.unit.id)
    ) {
      const targetPage =
        found.node.pages.find((p) => p.id === progress.lastPageId) ?? found.node.pages[0];
      if (targetPage) {
        const banner = createEl('section', 'resume-banner');
        const info = createEl('div', 'resume-banner-info');
        const label = createEl('span', 'resume-banner-label', '继续上次');
        const detail = createEl(
          'strong',
          'resume-banner-title',
          `${found.unit.code} · ${found.node.title} · ${targetPage.tabLabel}`
        );
        info.append(label, detail);

        const resumeBtn = createEl('button', 'btn btn-primary', '继续 →');
        resumeBtn.type = 'button';
        resumeBtn.addEventListener('click', () =>
          onOpenNode(found.unit.id, found.node.id, targetPage.id)
        );

        banner.append(info, resumeBtn);
        main.appendChild(banner);
      }
    }
  }

  const activeUnits: LearningUnit[] = [];
  const completedUnits: LearningUnit[] = [];
  for (const unit of enrolledUnits) {
    const unitProg = getUnitProgress(unit, progress.completedTodos);
    if (unitProg.isComplete) {
      completedUnits.push(unit);
    } else {
      activeUnits.push(unit);
    }
  }

  if (activeUnits.length > 0) {
    const list = createEl('div', 'unit-list');
    for (const unit of activeUnits) {
      const unitProg = getUnitProgress(unit, progress.completedTodos);
      const nextNode = getNextRecommendedNode(unit, progress.completedTodos);

      const card = createEl('article', 'unit-card');
      const head = createEl('div', 'unit-card-head');
      const badges = createEl('div', 'unit-badges');
      badges.append(
        createEl('span', 'node-chapter-tag', unit.code),
        ...(unit.unitType === 'piece'
          ? [createEl('span', 'unit-type-badge is-piece', '单曲精学')]
          : []),
        createEl('span', 'unit-level-badge', unit.level)
      );

      const removeBtn = createEl('button', 'btn btn-ghost btn-unit-remove', '移出');
      removeBtn.type = 'button';
      removeBtn.addEventListener('click', () => onUnenrollUnit(unit.id));
      head.append(badges, removeBtn);

      const title = createEl('h3', 'unit-card-title', unit.title);
      const subtitle = createEl('p', 'unit-card-sub', unit.subtitle);

      const progressRow = createEl('div', 'node-progress-row');
      const track = createEl('div', 'progress-track');
      const fill = createEl('div', 'progress-fill');
      fill.style.width = `${unitProg.pct}%`;
      track.appendChild(fill);
      const optSuffix =
        unitProg.optionalTotal > 0
          ? ` · 拓展 ${unitProg.optionalDone}/${unitProg.optionalTotal}`
          : '';
      const progressText = createEl(
        'span',
        'progress-text',
        `${unitProg.pct}% · ${unitProg.completedNodes}/${unitProg.totalNodes} 节点${optSuffix}`
      );
      progressRow.append(track, progressText);

      card.append(head, title, subtitle, progressRow);

      if (nextNode) {
        card.appendChild(createEl('div', 'unit-next-hint', `下一节点：${nextNode.title}`));
      }

      const actions = createEl('div', 'unit-card-actions');
      if (nextNode) {
        const startBtn = createEl(
          'button',
          'btn btn-primary',
          unitProg.done > 0 ? '继续练习 →' : '开始练习 →'
        );
        startBtn.type = 'button';
        startBtn.addEventListener('click', () => onOpenNode(unit.id, nextNode.id));
        actions.appendChild(startBtn);
      }

      const detailBtn = createEl('button', 'btn', '查看目录');
      detailBtn.type = 'button';
      detailBtn.addEventListener('click', () => onOpenUnit(unit.id));
      actions.appendChild(detailBtn);

      card.appendChild(actions);
      list.appendChild(card);
    }
    main.appendChild(list);
  }

  if (completedUnits.length > 0) {
    const details = createEl('details', 'completed-units-group');
    if (activeUnits.length === 0) {
      details.open = true;
    }
    const summary = createEl(
      'summary',
      'completed-units-summary',
      `已完成（${completedUnits.length}）`
    );
    details.appendChild(summary);

    const list = createEl('div', 'unit-list completed-unit-list');
    for (const unit of completedUnits) {
      const unitProg = getUnitProgress(unit, progress.completedTodos);
      const card = createEl('article', 'unit-card is-complete');

      const head = createEl('div', 'unit-card-head');
      const badges = createEl('div', 'unit-badges');
      badges.append(
        createEl('span', 'node-chapter-tag', unit.code),
        createEl('span', 'unit-status-badge is-complete', '✓ 已完成')
      );

      const removeBtn = createEl('button', 'btn btn-ghost btn-unit-remove', '移出');
      removeBtn.type = 'button';
      removeBtn.addEventListener('click', () => onUnenrollUnit(unit.id));
      head.append(badges, removeBtn);

      const title = createEl('h3', 'unit-card-title', unit.title);
      const stats = createEl(
        'div',
        'unit-meta-line',
        `${unitProg.completedNodes}/${unitProg.totalNodes} 节点 · 100%`
      );

      const actions = createEl('div', 'unit-card-actions');
      const reviewBtn = createEl('button', 'btn btn-primary', '再次复习 →');
      reviewBtn.type = 'button';
      reviewBtn.addEventListener('click', () => onOpenUnit(unit.id));
      actions.appendChild(reviewBtn);

      card.append(head, title, stats, actions);
      list.appendChild(card);
    }

    details.appendChild(list);
    main.appendChild(details);
  }

  const footerRow = createEl('div', 'units-footer-row');
  const browseBtn = createEl('button', 'btn btn-ghost', '浏览全部单元 →');
  browseBtn.type = 'button';
  browseBtn.addEventListener('click', onBrowseCatalog);
  footerRow.appendChild(browseBtn);
  main.appendChild(footerRow);

  stage.replaceChildren(scroll);
}

export function renderCatalogView(stage: HTMLElement, opts: CatalogViewOptions): void {
  const { progress, onEnrollAndOpen, onUnenrollUnit, onOpenUnit } = opts;
  const scroll = createEl('div', 'path-scroll');
  const main = createEl('div', 'units-main');
  scroll.appendChild(main);

  const list = createEl('div', 'unit-list');

  for (const unit of CURRICULUM_UNITS) {
    const isEnrolled = progress.enrolledUnitIds.includes(unit.id);
    const unitProg = getUnitProgress(unit, progress.completedTodos);
    const songCount = getUnitSongCount(unit);

    const card = createEl('article', `unit-card${unitProg.isComplete ? ' is-complete' : ''}`);

    const head = createEl('div', 'unit-card-head');
    const badges = createEl('div', 'unit-badges');
    badges.append(
      createEl('span', 'node-chapter-tag', unit.code),
      ...(unit.unitType === 'piece'
        ? [createEl('span', 'unit-type-badge is-piece', '单曲精学')]
        : []),
      createEl('span', 'unit-level-badge', unit.level)
    );
    head.appendChild(badges);

    if (isEnrolled) {
      const statusBadge = createEl(
        'span',
        `unit-status-badge${unitProg.isComplete ? ' is-complete' : ''}`,
        unitProg.isComplete ? '✓ 已完成' : '已加入'
      );
      head.appendChild(statusBadge);
    }

    const title = createEl('h3', 'unit-card-title', unit.title);
    const subtitle = createEl('p', 'unit-card-sub', unit.subtitle);

    const tagsRow = createEl('div', 'unit-tags');
    tagsRow.appendChild(
      createEl('span', 'unit-stat-text', `${unit.nodes.length} 节点 · ${songCount} 首曲目`)
    );
    for (const tag of unit.tags) {
      tagsRow.appendChild(createEl('span', 'unit-tag-pill', tag));
    }

    card.append(head, title, subtitle);
    if (unit.pieceMeta) {
      card.appendChild(createEl('div', 'piece-meta-line', formatPieceMeta(unit.pieceMeta)));
    }
    card.appendChild(tagsRow);

    if (unitProg.done > 0 || unitProg.optionalDone > 0) {
      const progressRow = createEl('div', 'node-progress-row');
      const track = createEl('div', 'progress-track');
      const fill = createEl('div', 'progress-fill');
      fill.style.width = `${unitProg.pct}%`;
      track.appendChild(fill);
      const optSuffix =
        unitProg.optionalTotal > 0
          ? ` · 拓展 ${unitProg.optionalDone}/${unitProg.optionalTotal}`
          : '';
      const progressText = createEl(
        'span',
        'progress-text',
        `${unitProg.pct}% (${unitProg.done}/${unitProg.total})${optSuffix}`
      );
      progressRow.append(track, progressText);
      card.appendChild(progressRow);
    }

    const actions = createEl('div', 'unit-card-actions');
    if (isEnrolled) {
      const enterBtn = createEl('button', 'btn btn-primary', '进入单元 →');
      enterBtn.type = 'button';
      enterBtn.addEventListener('click', () => onOpenUnit(unit.id));

      const removeBtn = createEl('button', 'btn btn-ghost', '移出');
      removeBtn.type = 'button';
      removeBtn.addEventListener('click', () => onUnenrollUnit(unit.id));

      actions.append(enterBtn, removeBtn);
    } else {
      const enrollBtn = createEl('button', 'btn btn-primary', '加入学习');
      enrollBtn.type = 'button';
      enrollBtn.addEventListener('click', () => onEnrollAndOpen(unit.id));

      const previewBtn = createEl('button', 'btn', '预览目录');
      previewBtn.type = 'button';
      previewBtn.addEventListener('click', () => onOpenUnit(unit.id));

      actions.append(enrollBtn, previewBtn);
    }

    card.appendChild(actions);
    list.appendChild(card);
  }

  main.appendChild(list);
  stage.replaceChildren(scroll);
}

export function renderUnitDetailView(stage: HTMLElement, opts: UnitDetailViewOptions): void {
  const { unit, progress, backLabel, onBack, onToggleEnroll, onOpenNode } = opts;
  const isEnrolled = progress.enrolledUnitIds.includes(unit.id);
  const unitProg = getUnitProgress(unit, progress.completedTodos);

  const scroll = createEl('div', 'path-scroll');
  const main = createEl('div', 'path-main');
  scroll.appendChild(main);

  // Unit Header Card
  const headerCard = createEl('section', 'content-card unit-detail-header');
  const topbar = createEl('div', 'unit-detail-topbar');

  const backBtn = createEl('button', 'btn btn-ghost', backLabel);
  backBtn.type = 'button';
  backBtn.addEventListener('click', onBack);

  const enrollBtn = createEl(
    'button',
    isEnrolled ? 'btn btn-ghost' : 'btn btn-primary',
    isEnrolled ? '移出我的练琴' : '＋ 加入学习'
  );
  enrollBtn.type = 'button';
  enrollBtn.addEventListener('click', () => onToggleEnroll(unit.id));

  topbar.append(backBtn, enrollBtn);

  const badges = createEl('div', 'unit-badges');
  badges.append(
    createEl('span', 'node-chapter-tag', unit.code),
    ...(unit.unitType === 'piece'
      ? [createEl('span', 'unit-type-badge is-piece', '单曲精学')]
      : []),
    createEl('span', 'unit-level-badge', unit.level)
  );

  const title = createEl('h2', 'unit-detail-title', unit.title);
  const subtitle = createEl('p', 'unit-detail-sub', unit.subtitle);

  const progressRow = createEl('div', 'node-progress-row');
  const track = createEl('div', 'progress-track');
  const fill = createEl('div', 'progress-fill');
  fill.style.width = `${unitProg.pct}%`;
  track.appendChild(fill);
  const optSuffix =
    unitProg.optionalTotal > 0
      ? ` · 拓展 ${unitProg.optionalDone}/${unitProg.optionalTotal}`
      : '';
  const progressText = createEl(
    'span',
    'progress-text',
    `${unitProg.pct}% (${unitProg.done}/${unitProg.total})${optSuffix}`
  );
  progressRow.append(track, progressText);

  headerCard.append(topbar, badges, title, subtitle);
  if (unit.pieceMeta) {
    headerCard.appendChild(createEl('div', 'piece-meta-line', formatPieceMeta(unit.pieceMeta)));
  }
  headerCard.appendChild(progressRow);
  main.appendChild(headerCard);

  // Node Timeline
  const timelineEl = createEl('ol', 'node-timeline');

  unit.nodes.forEach((node, index) => {
    const { done, total, pct, isComplete, optionalDone, optionalTotal } = getNodeProgress(
      node,
      progress.completedTodos
    );

    const li = createEl(
      'li',
      `timeline-item${node.comingSoon ? ' is-soon' : ''}${isComplete ? ' is-complete' : ''}`
    );

    const marker = createEl(
      'div',
      `timeline-marker kind-${node.kind}`,
      getNodeMarkerText(node.kind, index, isComplete)
    );

    const card = createEl('article', 'node-card');

    const metaRow = createEl('div', 'node-card-meta');
    metaRow.append(
      createEl('span', 'node-chapter-tag', node.chapterLabel),
      createEl('span', 'node-kind-badge', getNodeKindLabel(node.kind))
    );

    const titleEl = createEl('h3', 'node-card-title', node.title);
    const subEl = createEl('p', 'node-card-sub', node.subtitle);
    card.append(metaRow, titleEl, subEl);

    if (!node.comingSoon) {
      if (total > 0 || optionalTotal > 0) {
        const nodeProgRow = createEl('div', 'node-progress-row');
        const nodeTrack = createEl('div', 'progress-track');
        const nodeFill = createEl('div', 'progress-fill');
        nodeFill.style.width = `${pct}%`;
        nodeTrack.appendChild(nodeFill);
        const nodeOptSuffix =
          optionalTotal > 0 ? ` · 选修 ${optionalDone}/${optionalTotal}` : '';
        const nodeProgText = createEl(
          'span',
          'progress-text',
          total > 0
            ? `${pct}% (${done}/${total})${nodeOptSuffix}`
            : `选修 ${optionalDone}/${optionalTotal}`
        );
        nodeProgRow.append(nodeTrack, nodeProgText);
        card.appendChild(nodeProgRow);
      }

      const quickRow = createEl('div', 'node-quick-pages');
      node.pages.forEach((p, pageIdx) => {
        const isDoneChip = p.kind === 'practice' && Boolean(progress.completedTodos[p.todo.id]);
        const isOpt = isPageOptional(p);
        const chip = createEl(
          'button',
          `page-chip${isDoneChip ? ' is-done' : ''}${isOpt ? ' is-optional' : ''}`,
          `${pageIdx + 1}. ${p.tabLabel}${isOpt ? ' · 选' : ''}${isDoneChip ? ' ✓' : ''}`
        );
        chip.type = 'button';
        chip.addEventListener('click', () => onOpenNode(unit.id, node.id, p.id));
        quickRow.appendChild(chip);
      });
      card.appendChild(quickRow);

      const enterBtn = createEl(
        'button',
        'btn btn-primary node-enter-btn',
        done > 0 && !isComplete ? '继续练习 →' : isComplete ? '再次复习 →' : '开始学习 →'
      );
      enterBtn.type = 'button';
      enterBtn.addEventListener('click', () => onOpenNode(unit.id, node.id));
      card.appendChild(enterBtn);
    } else {
      card.appendChild(createEl('div', 'soon-pill', '即将上线'));
    }

    li.append(marker, card);
    timelineEl.appendChild(li);
  });

  main.appendChild(timelineEl);
  stage.replaceChildren(scroll);
}
