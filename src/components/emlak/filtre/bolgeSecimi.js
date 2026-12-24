export function buildRegionTree(regions) {
  const map = new Map();

  for (const region of regions) {
    const id = Number(region.id);

    if (!Number.isInteger(id)) continue;

    map.set(id, {
      id,
      name: region.name ?? region.ad ?? "",
      parentId:
        region.parentBolgeId == null ? null : Number(region.parentBolgeId),
      children: [],
    });
  }

  const roots = [];

  for (const node of map.values()) {
    const parent = map.get(node.parentId);

    if (parent && parent.id !== node.id) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortNodes = (items, visited = new Set()) => {
    items.sort((a, b) => a.name.localeCompare(b.name, "tr"));

    for (const node of items) {
      if (visited.has(node.id)) {
        node.children = [];
        continue;
      }

      visited.add(node.id);

      node.children = node.children.filter((child) => !visited.has(child.id));

      sortNodes(node.children, visited);
    }
  };

  sortNodes(roots);

  return roots;
}

export function collectDescendantIds(node) {
  const ids = [];
  const visited = new Set();

  const visit = (current) => {
    if (visited.has(current.id)) return;

    visited.add(current.id);
    ids.push(current.id);

    for (const child of current.children) {
      visit(child);
    }
  };

  visit(node);

  return ids;
}
