---
title: Composite
description: Treat single items and groups of items the same way, to work with trees.
sidebar:
  order: 4
---

## What and why

Many things are trees: folders that contain files and other folders, menus with submenus, UI components that contain other components, an order made of products and bundles of products.

With Composite, single items ("leaves") and groups ("composites") share the same interface. Code that asks "what is your size?" does not need to know whether it is talking to a file or a folder: the folder answers by asking its children.

## Minimal example

```ts
interface FsItem {
  readonly name: string;
  size(): number;
  print(indent?: string): void;
}

class FileItem implements FsItem {
  readonly name: string;
  private bytes: number;

  constructor(name: string, bytes: number) {
    this.name = name;
    this.bytes = bytes;
  }

  size() {
    return this.bytes;
  }

  print(indent = '') {
    console.log(`${indent}${this.name} (${this.bytes} B)`);
  }
}

class Folder implements FsItem {
  readonly name: string;
  private children: FsItem[] = [];

  constructor(name: string) {
    this.name = name;
  }

  add(...items: FsItem[]): this {
    this.children.push(...items);
    return this;
  }

  size(): number {
    return this.children.reduce((total, child) => total + child.size(), 0);
  }

  print(indent = '') {
    console.log(`${indent}${this.name}/ (${this.size()} B)`);
    for (const child of this.children) child.print(indent + '  ');
  }
}

const project = new Folder('project').add(
  new FileItem('README.md', 1200),
  new Folder('src').add(new FileItem('index.ts', 3400), new FileItem('utils.ts', 800)),
);

project.print();
// project/ (5400 B)
//   README.md (1200 B)
//   src/ (4200 B)
//     index.ts (3400 B)
//     utils.ts (800 B)
```

`Folder.size()` does not care whether a child is a file or another folder: it calls `size()` and the recursion does the rest.

## Common mistakes

- **Methods that make no sense on leaves.** Putting `add()` in the shared interface forces files to implement it (and throw). Keep it only on `Folder`.
- **Cycles.** A folder added inside itself makes `size()` recurse forever. If the tree comes from user input, check for it.
- **Recomputing everything.** In the example, `print()` calls `size()` at every level, which walks the subtree again each time. Fine for a small tree; for big ones, compute sizes once and pass them down.
- **Classes when data is enough.** In TypeScript a tree is often just data plus a recursive function. That is the exercise.

## Exercise

Represent the same tree as **plain data**, with a type like:

```ts
type Entry =
  | { kind: 'file'; name: string; bytes: number }
  | { kind: 'folder'; name: string; children: Entry[] };
```

Write `totalSize(entry: Entry): number`, and test it on a folder with a file and a subfolder.

<details>
<summary>Solution</summary>

```ts
function totalSize(entry: Entry): number {
  if (entry.kind === 'file') return entry.bytes;
  return entry.children.reduce((sum, child) => sum + totalSize(child), 0);
}

const tree: Entry = {
  kind: 'folder',
  name: 'project',
  children: [
    { kind: 'file', name: 'README.md', bytes: 1200 },
    { kind: 'folder', name: 'src', children: [{ kind: 'file', name: 'index.ts', bytes: 3400 }] },
  ],
};

console.log(totalSize(tree)); // 4600
```

The `kind` field lets TypeScript know, after the `if`, which of the two shapes you have (this is called a *discriminated union*). Data is easier to save as JSON and to send over the network; classes are handier when every node has a lot of behavior.

</details>

## Further reading

- [Decorator](../decorator/)
- [Iterator](../../behavioral/iterator/): walking the same tree with a generator
- [Refactoring Guru: Composite](https://refactoring.guru/design-patterns/composite)
