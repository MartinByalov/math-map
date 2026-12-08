// Math Map interactive SPA (minimalist editorial style, full recursive vertical tree, KaTeX)
import { BRANCHES, LESSONS } from './content/manifest.js';
import {
  buildBreadcrumbs,
  buildTree,
  countLessons,
  findNodeByPath,
  flattenTree,
  getParentPath,
  normalizePath,
} from './core/tree.js';

const LANG_KEY = 'mathgraph-lang';
const rootNode = buildTree(BRANCHES, LESSONS);
const allNodes = flattenTree(rootNode);

let currentLang = readSavedLang();
let resizeObserver = null;

const UI = {
  bg: {
    backUp: 'Нагоре',
    searchPlaceholder: 'Търси тема...',
    searchEmpty: 'Няма намерени теми.',
    branchLabel: 'Дял',
    lessonLabel: 'Урок',
    lessonsCount: (n) => (n === 1 ? '1 урок' : `${n} урока`),
    stageHint: 'Кликни извън картата или върху корена за ниво нагоре.',
    rootHint: 'Кликни върху дял, за да фокусираш неговото поддърво, или директно върху урок.',
    history: 'История',
    prerequisites: 'Предпоставки',
    noPrereq: 'Няма - това е начално понятие.',
    axioms: 'Аксиоми и дефиниции',
    theorem: 'Теорема',
    proof: 'Доказателство',
    examples: 'Примери',
    interactive: 'Интерактивност',
    exercises: 'Задачи',
    solution: 'Решение',
    whatOpens: 'Какво отваря',
    noNext: 'Очаква следващи уроци в графа.',
    peanoAdd: '+ S(n)',
    peanoSub: '- 1',
    peanoReset: '0',
    divZero: 'b = 0 (делението на нула не е дефинирано)',
    divYes: 'Дели се без остатък',
    divNo: 'Има остатък',
    divVisualNote: (q, r, b) =>
      r === 0
        ? `${q} пълни групи по ${b}`
        : `${q} пълни групи по ${b} + остатък ${r}`,
    matrixPrev: 'Назад',
    matrixNext: 'Следваща стъпка',
    matrixReset: 'Нулирай',
  },
  en: {
    backUp: 'Up',
    searchPlaceholder: 'Search topic...',
    searchEmpty: 'No matching topics.',
    branchLabel: 'Branch',
    lessonLabel: 'Lesson',
    lessonsCount: (n) => (n === 1 ? '1 lesson' : `${n} lessons`),
    stageHint: 'Click outside the tree or on the root node to go up one level.',
    rootHint: 'Click any branch to focus its subtree, or click directly on a lesson.',
    history: 'History',
    prerequisites: 'Prerequisites',
    noPrereq: 'None - this is a foundational concept.',
    axioms: 'Axioms & Definitions',
    theorem: 'Theorem',
    proof: 'Proof',
    examples: 'Examples',
    interactive: 'Interactive',
    exercises: 'Exercises',
    solution: 'Solution',
    whatOpens: 'What It Opens',
    noNext: 'Awaiting next lessons in the graph.',
    peanoAdd: '+ S(n)',
    peanoSub: '- 1',
    peanoReset: '0',
    divZero: 'b = 0 (division by zero is undefined)',
    divYes: 'Divides evenly',
    divNo: 'Nonzero remainder',
    divVisualNote: (q, r, b) =>
      r === 0
        ? `${q} full groups of ${b}`
        : `${q} full groups of ${b} + remainder ${r}`,
    matrixPrev: 'Back',
    matrixNext: 'Next step',
    matrixReset: 'Reset',
  },
};

function readSavedLang() {
  try {
    return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'bg';
  } catch {
    return 'bg';
  }
}

function setLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'bg';
  document.documentElement.setAttribute('data-lang', currentLang);
  document.documentElement.setAttribute('lang', currentLang);
  try {
    localStorage.setItem(LANG_KEY, currentLang);
  } catch {}
  renderCurrentRoute();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderLatexExpr(expr, displayMode) {
  const k = window.katex;
  if (k && typeof k.renderToString === 'function') {
    try {
      return k.renderToString(expr.trim(), { displayMode, throwOnError: false });
    } catch {
      return `<code>${escapeHtml(expr.trim())}</code>`;
    }
  }
  return `<code>${escapeHtml(expr.trim())}</code>`;
}

function renderMath(raw) {
  const text = String(raw || '');
  const parts = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let last = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(escapeHtml(text.slice(last, match.index)));
    }
    if (match[1] !== undefined) {
      parts.push(renderLatexExpr(match[1], true));
    } else {
      parts.push(renderLatexExpr(match[2], false));
    }
    last = regex.lastIndex;
  }
  if (last < text.length) {
    parts.push(escapeHtml(text.slice(last)));
  }
  return parts.join('');
}

function t() {
  return UI[currentLang];
}

function titleOf(node) {
  return node.title[currentLang] || node.title.bg;
}

function currentPathFromHash() {
  const clean = normalizePath(location.hash);
  return clean || 'mathematics';
}

function navigateTo(nodePath) {
  const clean = normalizePath(nodePath) || 'mathematics';
  const targetHash = `#${clean}`;
  if (location.hash === targetHash) {
    renderCurrentRoute();
  } else {
    location.hash = targetHash;
  }
}

function renderTopbar(node) {
  const ui = t();
  const crumbs = buildBreadcrumbs(rootNode, node.path);
  const parentPath = getParentPath(node.path);

  const crumbHtml = crumbs
    .map((c, idx) => {
      const isLast = idx === crumbs.length - 1;
      const sep = idx > 0 ? `<span class="mm-crumb-sep" aria-hidden="true">/</span>` : '';
      return `${sep}<a href="#${c.path}" class="mm-crumb ${isLast ? 'current' : ''}">${escapeHtml(c.title[currentLang])}</a>`;
    })
    .join('');

  return `
    <header class="mm-topbar">
      <div class="mm-topbar-left">
        ${parentPath ? `<a href="#${parentPath}" class="mm-up-btn">&larr; ${escapeHtml(ui.backUp)}</a>` : ''}
        <nav class="mm-breadcrumbs" aria-label="Breadcrumb">${crumbHtml}</nav>
      </div>
      <div class="mm-topbar-right">
        <div class="mm-search-wrap">
          <input type="search" id="mm-search" class="mm-search-input" placeholder="${escapeHtml(ui.searchPlaceholder)}" autocomplete="off" />
          <div id="mm-search-results" class="mm-search-results" role="listbox"></div>
        </div>
        <div class="mm-lang-switch" role="group" aria-label="Language">
          <button type="button" class="mm-lang-btn ${currentLang === 'bg' ? 'active' : ''}" data-set-lang="bg">BG</button>
          <button type="button" class="mm-lang-btn ${currentLang === 'en' ? 'active' : ''}" data-set-lang="en">EN</button>
        </div>
      </div>
    </header>
  `;
}

// Recursively render the full vertical tree below the focused node
function renderSubtree(node, depth, parentId, rootParentHref) {
  const ui = t();
  const nodeId = `mm-n-${node.path.replace(/[^a-z0-9]/gi, '_')}`;
  const isRoot = depth === 0;
  const isLesson = node.type === 'lesson';
  const href = isRoot ? `#${rootParentHref || node.path}` : `#${node.path}`;

  let cls = 'mm-node';
  if (isRoot) cls += ' root-node';
  else if (isLesson) cls += ' lesson-node';
  else if (depth >= 2) cls += ' subbranch-node';

  const count = !isLesson ? countLessons(node) : 0;
  const metaHtml = !isLesson && depth <= 1
    ? `<span class="mm-node-meta">${escapeHtml(ui.lessonsCount(count))}</span>`
    : '';

  const childrenHtml =
    node.children && node.children.length > 0
      ? `<div class="mm-subtree-children">
          ${node.children.map((ch) => renderSubtree(ch, depth + 1, nodeId, rootParentHref)).join('')}
        </div>`
      : '';

  return `
    <div class="mm-subtree">
      <a
        href="${href}"
        class="${cls}"
        id="${nodeId}"
        data-node-id="${nodeId}"
        data-parent-id="${parentId || ''}"
        data-depth="${depth}"
        data-stop-stage
      >
        <span>${escapeHtml(titleOf(node))}</span>
        ${metaHtml}
      </a>
      ${childrenHtml}
    </div>
  `;
}

function renderMindMap(node) {
  const ui = t();
  const parentPath = getParentPath(node.path);
  const desc = node.description ? node.description[currentLang] : '';

  return `
    <section class="mm-stage ${parentPath ? 'can-step-up' : ''}" id="mm-stage" data-parent-path="${parentPath || ''}">
      <div class="mm-stage-head" data-stop-stage>
        ${desc ? `<p class="mm-stage-desc">${escapeHtml(desc)}</p>` : ''}
        <div class="mm-stage-legend">
          <span class="mm-legend-item"><span class="mm-legend-swatch branch"></span>${escapeHtml(ui.branchLabel)}</span>
          <span class="mm-legend-item"><span class="mm-legend-swatch lesson"></span>${escapeHtml(ui.lessonLabel)}</span>
        </div>
      </div>

      <div class="mm-tree-canvas" id="mm-tree-canvas">
        <svg class="mm-svg" id="mm-svg" aria-hidden="true"></svg>
        ${renderSubtree(node, 0, '', parentPath)}
      </div>

      <p class="mm-stage-footer" data-stop-stage>${escapeHtml(parentPath ? ui.stageHint : ui.rootHint)}</p>
    </section>
  `;
}

// Orthogonal right-angle SVG connectors across ALL tree depths
function drawMindMapConnectors() {
  const canvas = document.getElementById('mm-tree-canvas');
  const svg = document.getElementById('mm-svg');
  if (!canvas || !svg) return;

  const cRect = canvas.getBoundingClientRect();
  if (cRect.width === 0 || cRect.height === 0) return;

  const nodesById = new Map();
  const allEls = canvas.querySelectorAll('[data-node-id]');
  allEls.forEach((el) => {
    nodesById.set(el.getAttribute('data-node-id'), el);
  });

  const paths = [];
  allEls.forEach((childEl) => {
    const parentId = childEl.getAttribute('data-parent-id');
    if (!parentId) return;
    const parentEl = nodesById.get(parentId);
    if (!parentEl) return;

    const pRect = parentEl.getBoundingClientRect();
    const chRect = childEl.getBoundingClientRect();
    const depth = Number(childEl.getAttribute('data-depth') || 1);

    const startX = pRect.left - cRect.left + pRect.width / 2;
    const startY = pRect.bottom - cRect.top;
    const endX = chRect.left - cRect.left + chRect.width / 2;
    const endY = chRect.top - cRect.top;
    const midY = startY + (endY - startY) / 2;

    const stroke = depth === 1 ? 'var(--mm-line-main)' : 'var(--mm-line-sub)';
    const width = depth === 1 ? '1.5' : '1.25';

    paths.push(
      `<path d="M ${startX.toFixed(1)} ${startY.toFixed(1)} V ${midY.toFixed(1)} H ${endX.toFixed(1)} V ${endY.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${width}" />`
    );
  });

  svg.setAttribute('viewBox', `0 0 ${cRect.width} ${cRect.height}`);
  svg.innerHTML = paths.join('');
}

function renderLinkPills(paths, emptyText) {
  if (!paths || paths.length === 0) {
    return `<p class="mm-empty-note">${escapeHtml(emptyText)}</p>`;
  }
  return `
    <div class="mm-link-list">
      ${paths
        .map((p) => {
          const target = findNodeByPath(rootNode, p);
          const label = target ? titleOf(target) : p;
          return `<a class="mm-link-pill" href="#${normalizePath(p)}">${escapeHtml(label)}</a>`;
        })
        .join('')}
    </div>
  `;
}

function renderInteractiveMarkup(type) {
  const ui = t();
  if (type === 'peano-stepper') {
    return `
      <div class="mm-lab" data-lab="peano-stepper">
        <div class="mm-lab-controls">
          <button type="button" class="mm-btn primary" id="mm-peano-next">${escapeHtml(ui.peanoAdd)}</button>
          <button type="button" class="mm-btn" id="mm-peano-prev">${escapeHtml(ui.peanoSub)}</button>
          <button type="button" class="mm-btn" id="mm-peano-reset">${escapeHtml(ui.peanoReset)}</button>
        </div>
        <div class="mm-lab-display" id="mm-peano-formula"></div>
        <div class="mm-peano-chain" id="mm-peano-chain"></div>
      </div>
    `;
  }
  if (type === 'divisibility-grid') {
    return `
      <div class="mm-lab" data-lab="divisibility-grid">
        <div class="mm-lab-controls">
          <label class="mm-field">a = <input type="number" id="mm-div-a" value="24" min="-999" max="999" /></label>
          <label class="mm-field">b = <input type="number" id="mm-div-b" value="6" min="-999" max="999" /></label>
        </div>
        <div class="mm-lab-display" id="mm-div-output"></div>
      </div>
    `;
  }
  if (type === 'matrix-rank') {
    return `
      <div class="mm-lab" data-lab="matrix-rank">
        <div class="mm-lab-controls">
          <button type="button" class="mm-btn" id="mm-rank-prev">${escapeHtml(ui.matrixPrev)}</button>
          <button type="button" class="mm-btn primary" id="mm-rank-next">${escapeHtml(ui.matrixNext)}</button>
          <button type="button" class="mm-btn" id="mm-rank-reset">${escapeHtml(ui.matrixReset)}</button>
        </div>
        <div class="mm-lab-display" id="mm-rank-output"></div>
      </div>
    `;
  }
  return '';
}

function renderLesson(node) {
  const ui = t();
  const lesson = node.lesson;
  const content = lesson[currentLang];

  const proofHtml = content.proof
    .map(
      (s, i) => `
      <div class="mm-proof-step">
        <div class="mm-step-main"><strong>${i + 1}.</strong> ${renderMath(s.step)}</div>
        <div class="mm-step-reason">${renderMath(s.reason)}</div>
      </div>
    `
    )
    .join('');

  const examplesHtml = content.examples.map((ex) => `<li>${renderMath(ex)}</li>`).join('');

  const exercisesHtml = content.exercises
    .map(
      (ex, i) => `
      <div class="mm-exercise">
        <div class="mm-exercise-q"><strong>${i + 1}.</strong> ${renderMath(ex.question)}</div>
        <details>
          <summary>${escapeHtml(ui.solution)}</summary>
          <p class="mm-exercise-sol">${renderMath(ex.solution)}</p>
        </details>
      </div>
    `
    )
    .join('');

  return `
    <article class="mm-lesson">
      <header class="mm-lesson-head">
        <div class="mm-lesson-kicker">${escapeHtml(ui.lessonLabel)}</div>
        <h1>${escapeHtml(content.title)}</h1>
      </header>

      <section class="mm-section">
        <h2>${escapeHtml(ui.history)}</h2>
        <p class="mm-prose">${renderMath(content.history)}</p>
      </section>

      <section class="mm-section">
        <h2>${escapeHtml(ui.axioms)}</h2>
        <div class="mm-prose">${renderMath(content.axiomsAndDefinitions)}</div>
      </section>

      <section class="mm-section">
        <h2>${escapeHtml(ui.theorem)}</h2>
        <div class="mm-theorem-box">${renderMath(content.theorem)}</div>
      </section>

      <section class="mm-section">
        <h2>${escapeHtml(ui.proof)}</h2>
        <div class="mm-proof-list">${proofHtml}</div>
      </section>

      <section class="mm-section">
        <h2>${escapeHtml(ui.examples)}</h2>
        <ul class="mm-examples">${examplesHtml}</ul>
      </section>

      <section class="mm-section">
        <h2>${escapeHtml(ui.interactive)}</h2>
        ${renderInteractiveMarkup(lesson.interactive?.type)}
      </section>

      <section class="mm-section">
        <h2>${escapeHtml(ui.exercises)}</h2>
        <div class="mm-exercise-list">${exercisesHtml}</div>
      </section>

      <section class="mm-section">
        <div class="mm-links-grid">
          <div class="mm-links-col">
            <h2>${escapeHtml(ui.prerequisites)}</h2>
            ${renderLinkPills(lesson.meta.prerequisites, ui.noPrereq)}
          </div>
          <div class="mm-links-col">
            <h2>${escapeHtml(ui.whatOpens)}</h2>
            ${renderLinkPills(lesson.meta.next, ui.noNext)}
          </div>
        </div>
      </section>
    </article>
  `;
}

function bindInteractiveLab(type) {
  const ui = t();

  if (type === 'peano-stepper') {
    let n = 0;
    const maxN = 8;
    const formulaEl = document.getElementById('mm-peano-formula');
    const chainEl = document.getElementById('mm-peano-chain');
    const nextBtn = document.getElementById('mm-peano-next');
    const prevBtn = document.getElementById('mm-peano-prev');
    const resetBtn = document.getElementById('mm-peano-reset');

    const update = () => {
      const expr = 'S('.repeat(n) + '0' + ')'.repeat(n);
      if (formulaEl) formulaEl.innerHTML = renderMath(`$$${n} = ${expr}$$`);
      if (chainEl) {
        const items = [];
        for (let i = 0; i <= n; i++) {
          if (i > 0) items.push(`<span class="mm-peano-arrow">&rarr;</span>`);
          const label = i === 0 ? '0' : `S(${i - 1}) = ${i}`;
          items.push(`<span class="mm-peano-chip ${i === n ? 'current' : ''}">${label}</span>`);
        }
        chainEl.innerHTML = items.join('');
      }
      if (nextBtn) nextBtn.disabled = n >= maxN;
      if (prevBtn) prevBtn.disabled = n <= 0;
    };

    nextBtn?.addEventListener('click', () => { n = Math.min(maxN, n + 1); update(); });
    prevBtn?.addEventListener('click', () => { n = Math.max(0, n - 1); update(); });
    resetBtn?.addEventListener('click', () => { n = 0; update(); });
    update();
  }

  if (type === 'divisibility-grid') {
    const aInput = document.getElementById('mm-div-a');
    const bInput = document.getElementById('mm-div-b');
    const outEl = document.getElementById('mm-div-output');

    const update = () => {
      if (!aInput || !bInput || !outEl) return;
      const a = Number.parseInt(aInput.value, 10);
      const b = Number.parseInt(bInput.value, 10);
      if (!Number.isFinite(a) || !Number.isFinite(b)) return;

      if (b === 0) {
        outEl.innerHTML = `<div class="mm-div-status no">${escapeHtml(ui.divZero)}</div>`;
        return;
      }

      const absB = Math.abs(b);
      const r = ((a % absB) + absB) % absB;
      const q = (a - r) / b;
      const divides = r === 0;

      const eqLatex = divides
        ? `${b} \\mid ${a} \\quad\\Longleftrightarrow\\quad ${a} = ${b} \\cdot (${q})`
        : `${b} \\nmid ${a} \\quad\\Longleftrightarrow\\quad ${a} = ${b} \\cdot (${q}) + ${r}`;

      let visualHtml = '';
      if (a > 0 && a <= 60 && absB <= 20) {
        const fullGroups = Math.floor(a / absB);
        const groups = [];
        for (let g = 0; g < fullGroups; g++) {
          groups.push(`<div class="mm-div-group">${'<span class="mm-div-dot"></span>'.repeat(absB)}</div>`);
        }
        if (r > 0) {
          groups.push(`<div class="mm-div-group remainder">${'<span class="mm-div-dot"></span>'.repeat(r)}</div>`);
        }
        visualHtml = `
          <div class="mm-div-note">${escapeHtml(ui.divVisualNote(fullGroups, r, absB))}</div>
          <div class="mm-div-groups">${groups.join('')}</div>
        `;
      }

      outEl.innerHTML = `
        <div class="mm-div-status ${divides ? 'yes' : 'no'}">${escapeHtml(divides ? ui.divYes : ui.divNo)}</div>
        <div>${renderMath(`$$${eqLatex}$$`)}</div>
        ${visualHtml}
      `;
    };

    aInput?.addEventListener('input', update);
    bInput?.addEventListener('input', update);
    update();
  }

  if (type === 'matrix-rank') {
    const steps = [
      {
        matrix: [
          [1, 2, 3],
          [2, 4, 6],
          [1, 1, 1],
        ],
        pivots: [[0, 0]],
        zeroRows: [],
        tag: { bg: 'Стъпка 0 / 3 - Начална матрица A', en: 'Step 0 / 3 - Initial matrix A' },
        desc: {
          bg: String.raw`Започваме с $3 \times 3$ матрица $A$. Забележете, че $R_2 = 2 \cdot R_1$.`,
          en: String.raw`Start with the $3 \times 3$ matrix $A$. Notice that $R_2 = 2 \cdot R_1$.`,
        },
      },
      {
        matrix: [
          [1, 2, 3],
          [0, 0, 0],
          [1, 1, 1],
        ],
        pivots: [[0, 0]],
        zeroRows: [1],
        tag: { bg: 'Стъпка 1 / 3 - R2 <- R2 - 2*R1', en: 'Step 1 / 3 - R2 <- R2 - 2*R1' },
        desc: {
          bg: String.raw`Прилагаме $R_2 \leftarrow R_2 - 2 \cdot R_1$. Вторият ред се нулира изцяло.`,
          en: String.raw`Apply $R_2 \leftarrow R_2 - 2 \cdot R_1$. Row 2 becomes a zero row.`,
        },
      },
      {
        matrix: [
          [1, 2, 3],
          [0, 0, 0],
          [0, -1, -2],
        ],
        pivots: [[0, 0], [2, 1]],
        zeroRows: [1],
        tag: { bg: 'Стъпка 2 / 3 - R3 <- R3 - R1', en: 'Step 2 / 3 - R3 <- R3 - R1' },
        desc: {
          bg: String.raw`Прилагаме $R_3 \leftarrow R_3 - R_1$, за да нулираме първия стълб под водещия елемент.`,
          en: String.raw`Apply $R_3 \leftarrow R_3 - R_1$ to clear column 1 below the first pivot.`,
        },
      },
      {
        matrix: [
          [1, 2, 3],
          [0, -1, -2],
          [0, 0, 0],
        ],
        pivots: [[0, 0], [1, 1]],
        zeroRows: [2],
        tag: { bg: 'Стъпка 3 / 3 - Размяна R2 <-> R3', en: 'Step 3 / 3 - Swap R2 <-> R3' },
        desc: {
          bg: String.raw`Местим нулевия ред най-отдолу. Получаваме точно 2 ненулеви реда в стъпаловидна форма, значи $\operatorname{rank}(A) = 2$.`,
          en: String.raw`Move the zero row to the bottom. There are exactly 2 nonzero rows in row echelon form, so $\operatorname{rank}(A) = 2$.`,
        },
      },
    ];

    let stepIdx = 0;
    const outEl = document.getElementById('mm-rank-output');
    const prevBtn = document.getElementById('mm-rank-prev');
    const nextBtn = document.getElementById('mm-rank-next');
    const resetBtn = document.getElementById('mm-rank-reset');

    const update = () => {
      const s = steps[stepIdx];
      const cells = s.matrix
        .flatMap((row, r) =>
          row.map((val, c) => {
            const isPivot = s.pivots.some(([pr, pc]) => pr === r && pc === c);
            const isZero = s.zeroRows.includes(r);
            return `<div class="mm-mcell ${isPivot ? 'pivot' : ''} ${isZero ? 'zero-row' : ''}">${val}</div>`;
          })
        )
        .join('');

      if (outEl) {
        outEl.innerHTML = `
          <div class="mm-matrix-wrap">
            <div class="mm-matrix-grid" role="table" aria-label="Matrix">${cells}</div>
            <div class="mm-matrix-info">
              <div class="mm-matrix-step-tag">${escapeHtml(s.tag[currentLang])}</div>
              <div class="mm-matrix-caption">${renderMath(s.desc[currentLang])}</div>
            </div>
          </div>
        `;
      }
      if (prevBtn) prevBtn.disabled = stepIdx <= 0;
      if (nextBtn) nextBtn.disabled = stepIdx >= steps.length - 1;
    };

    prevBtn?.addEventListener('click', () => { stepIdx = Math.max(0, stepIdx - 1); update(); });
    nextBtn?.addEventListener('click', () => { stepIdx = Math.min(steps.length - 1, stepIdx + 1); update(); });
    resetBtn?.addEventListener('click', () => { stepIdx = 0; update(); });
    update();
  }
}

function bindTopbarEvents() {
  document.querySelectorAll('.mm-lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-set-lang');
      if (lang) setLang(lang);
    });
  });

  const searchInput = document.getElementById('mm-search');
  const resultsEl = document.getElementById('mm-search-results');
  if (!searchInput || !resultsEl) return;

  const ui = t();
  const updateResults = () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      resultsEl.classList.remove('open');
      resultsEl.innerHTML = '';
      return;
    }
    const matches = allNodes
      .filter((n) => {
        return (
          n.title.bg.toLowerCase().includes(q) ||
          n.title.en.toLowerCase().includes(q) ||
          n.path.toLowerCase().includes(q)
        );
      })
      .slice(0, 8);

    if (matches.length === 0) {
      resultsEl.innerHTML = `<div class="mm-search-empty">${escapeHtml(ui.searchEmpty)}</div>`;
    } else {
      resultsEl.innerHTML = matches
        .map(
          (n) => `
          <a href="#${n.path}" class="mm-search-item">
            <span>${escapeHtml(titleOf(n))}</span>
            <span class="mm-search-kind">${escapeHtml(n.type === 'lesson' ? ui.lessonLabel : ui.branchLabel)}</span>
          </a>
        `
        )
        .join('');
    }
    resultsEl.classList.add('open');
  };

  searchInput.addEventListener('input', updateResults);
  searchInput.addEventListener('focus', updateResults);
  document.addEventListener('click', (e) => {
    if (!resultsEl.contains(e.target) && e.target !== searchInput) {
      resultsEl.classList.remove('open');
    }
  });
}

function renderCurrentRoute() {
  const app = document.getElementById('math-map-app');
  if (!app) return;

  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }

  const reqPath = currentPathFromHash();
  const node = findNodeByPath(rootNode, reqPath) || rootNode;

  document.title = `${titleOf(node)} - Math Map`;

  app.innerHTML =
    renderTopbar(node) +
    (node.type === 'lesson' ? renderLesson(node) : renderMindMap(node));

  bindTopbarEvents();

  if (node.type === 'lesson') {
    bindInteractiveLab(node.lesson?.interactive?.type);
  } else {
    const stage = document.getElementById('mm-stage');
    if (stage) {
      stage.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-stage]')) return;
        const parent = stage.getAttribute('data-parent-path');
        if (parent) navigateTo(parent);
      });
    }
    const canvas = document.getElementById('mm-tree-canvas');
    if (canvas && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => requestAnimationFrame(drawMindMapConnectors));
      resizeObserver.observe(canvas);
    }
    requestAnimationFrame(drawMindMapConnectors);
  }
}

window.addEventListener('hashchange', renderCurrentRoute);
window.addEventListener('resize', () => requestAnimationFrame(drawMindMapConnectors));

function boot() {
  document.documentElement.setAttribute('data-lang', currentLang);
  document.documentElement.setAttribute('lang', currentLang);
  renderCurrentRoute();
  if (!window.katex) {
    window.addEventListener('load', () => {
      if (window.katex) renderCurrentRoute();
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
