// Validator for Math Map lessons (bilingual completeness, jargon check, links, and LaTeX escapes)
import { BRANCHES, LESSONS } from '../content/manifest.js';
import { buildTree, findNodeByPath } from '../core/tree.js';

const FORBIDDEN_WORDS = ['очевидно', 'тривиално', 'obviously', 'trivially'];
const BROKEN_LATEX_PATTERNS = [
  /[\x08\x09\x0c\x0d]/, // accidental \b, \t, \f, \r from unescaped LaTeX like \begin or \times
  /\$[^$]*(?:^|[^\\])(?:neq|mid|cdot|operatorname|times|begin|end|rightarrow|leftarrow)\b[^$]*\$/,
];

const errors = [];
const ids = new Set();
const allLessonPaths = new Set(Object.keys(LESSONS));
const tree = buildTree(BRANCHES, LESSONS);

function checkLatexStrings(relPath, lang, field, value) {
  const str = String(value || '');
  const dollarMatches = str.match(/(?<!\\)\$/g) || [];
  if (dollarMatches.length % 2 !== 0) {
    errors.push(`[${relPath}] Unbalanced $ math delimiter in ${lang}.${field}`);
  }
  for (const re of BROKEN_LATEX_PATTERNS) {
    if (re.test(str)) {
      errors.push(`[${relPath}] Broken or unescaped LaTeX command in ${lang}.${field}: ${str.slice(0, 80)}`);
    }
  }
}

for (const [relPath, data] of Object.entries(LESSONS)) {
  if (!findNodeByPath(tree, relPath)) {
    errors.push(`[${relPath}] Not reachable in built tree`);
  }

  if (!data?.meta?.id) {
    errors.push(`[${relPath}] Missing meta.id`);
  } else if (ids.has(data.meta.id)) {
    errors.push(`[${relPath}] Duplicate id: ${data.meta.id}`);
  } else {
    ids.add(data.meta.id);
  }

  for (const lang of ['bg', 'en']) {
    const content = data[lang];
    if (!content) {
      errors.push(`[${relPath}] Missing ${lang} content`);
      continue;
    }
    if (!content.title || !content.history || !content.axiomsAndDefinitions || !content.theorem) {
      errors.push(`[${relPath}] Incomplete required fields in ${lang}`);
    }
    checkLatexStrings(relPath, lang, 'history', content.history);
    checkLatexStrings(relPath, lang, 'axiomsAndDefinitions', content.axiomsAndDefinitions);
    checkLatexStrings(relPath, lang, 'theorem', content.theorem);

    if (!content.proof?.length) {
      errors.push(`[${relPath}] Missing proof steps in ${lang}`);
    } else {
      content.proof.forEach((p, idx) => {
        if (!p.step || !p.reason) {
          errors.push(`[${relPath}] Proof step ${idx + 1} missing step/reason in ${lang}`);
        }
        checkLatexStrings(relPath, lang, `proof[${idx}].step`, p.step);
        checkLatexStrings(relPath, lang, `proof[${idx}].reason`, p.reason);
      });
    }

    (content.examples || []).forEach((ex, idx) => {
      checkLatexStrings(relPath, lang, `examples[${idx}]`, ex);
    });
    (content.exercises || []).forEach((ex, idx) => {
      checkLatexStrings(relPath, lang, `exercises[${idx}].question`, ex.question);
      checkLatexStrings(relPath, lang, `exercises[${idx}].solution`, ex.solution);
    });

    const fullText = JSON.stringify(content).toLowerCase();
    for (const word of FORBIDDEN_WORDS) {
      if (fullText.includes(word)) {
        errors.push(`[${relPath}] Forbidden jargon "${word}" found in ${lang}`);
      }
    }
  }

  if (data.bg.proof.length !== data.en.proof.length) {
    errors.push(`[${relPath}] Proof step count mismatch between BG and EN`);
  }
  if (data.bg.exercises.length !== data.en.exercises.length) {
    errors.push(`[${relPath}] Exercise count mismatch between BG and EN`);
  }

  for (const link of [...data.meta.prerequisites, ...data.meta.next]) {
    if (!allLessonPaths.has(link)) {
      errors.push(`[${relPath}] Broken link: ${link}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Math Map validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Math Map validation passed: ${allLessonPaths.size} lessons, ${Object.keys(BRANCHES).length} branches checked.`);
