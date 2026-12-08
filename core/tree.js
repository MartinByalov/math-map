// Pure tree builder and path utilities for Math Map
export function formatSlug(slug) {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function normalizePath(path) {
  return String(path || '')
    .replace(/^#\/?/, '')
    .replace(/^\/+|\/+$/g, '');
}

export function buildTree(branches, lessons) {
  const branchMetaMap = new Map(Object.entries(branches));
  const rootMeta = branchMetaMap.get('mathematics') ?? {
    title: { bg: 'Математика', en: 'Mathematics' },
    description: {
      bg: 'Йерархична карта на математическите понятия, теореми и доказателства.',
      en: 'Hierarchical map of mathematical concepts, theorems, and proofs.',
    },
    order: 0,
  };

  const root = {
    slug: 'mathematics',
    path: 'mathematics',
    type: 'branch',
    title: rootMeta.title,
    description: rootMeta.description || null,
    order: rootMeta.order ?? 0,
    children: [],
  };

  const ensureBranch = (parent, slug, fullPath) => {
    let existing = parent.children.find((c) => c.slug === slug);
    if (!existing) {
      const meta = branchMetaMap.get(fullPath);
      existing = {
        slug,
        path: fullPath,
        type: 'branch',
        title: meta?.title ?? { bg: formatSlug(slug), en: formatSlug(slug) },
        description: meta?.description || null,
        order: meta?.order ?? 999,
        children: [],
      };
      parent.children.push(existing);
    }
    return existing;
  };

  for (const [relPath, lesson] of Object.entries(lessons)) {
    const clean = normalizePath(relPath);
    const segments = clean.split('/');
    if (segments[0] !== 'mathematics' || segments.length < 2) continue;

    let current = root;
    let currentPath = 'mathematics';

    for (let i = 1; i < segments.length - 1; i++) {
      const seg = segments[i];
      currentPath = `${currentPath}/${seg}`;
      current = ensureBranch(current, seg, currentPath);
    }

    const lessonSlug = segments[segments.length - 1];
    const lessonPath = `${currentPath}/${lessonSlug}`;
    current.children.push({
      slug: lessonSlug,
      path: lessonPath,
      type: 'lesson',
      title: { bg: lesson.bg.title, en: lesson.en.title },
      order: lesson.meta.order ?? 999,
      children: [],
      lesson,
    });
  }

  const sortTree = (node) => {
    node.children.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
    node.children.forEach(sortTree);
  };
  sortTree(root);

  return root;
}

export function flattenTree(root) {
  const result = [root];
  for (const child of root.children) {
    result.push(...flattenTree(child));
  }
  return result;
}

export function findNodeByPath(root, path) {
  const normalized = normalizePath(path);
  if (!normalized || normalized === root.path) return root;
  for (const child of root.children) {
    const found = findNodeByPath(child, normalized);
    if (found) return found;
  }
  return null;
}

export function countLessons(node) {
  if (node.type === 'lesson') return 1;
  return node.children.reduce((sum, child) => sum + countLessons(child), 0);
}

export function getParentPath(nodePath) {
  const segments = normalizePath(nodePath).split('/').filter(Boolean);
  if (segments.length <= 1) return null;
  return segments.slice(0, -1).join('/');
}

export function buildBreadcrumbs(root, nodePath) {
  const segments = normalizePath(nodePath).split('/').filter(Boolean);
  if (segments.length === 0) {
    return [{ path: root.path, title: root.title }];
  }
  return segments.map((seg, idx) => {
    const partial = segments.slice(0, idx + 1).join('/');
    const target = findNodeByPath(root, partial);
    return {
      path: partial,
      title: target ? target.title : { bg: formatSlug(seg), en: formatSlug(seg) },
    };
  });
}
