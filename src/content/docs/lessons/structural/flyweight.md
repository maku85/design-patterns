---
title: Flyweight
description: Save memory by sharing the common part of many similar objects.
sidebar:
  order: 7
---

## What and why

A map with 100,000 trees. Each tree has a position, which is unique, and a species with its color and texture, which is the same for thousands of trees. If every tree carries its own copy of the texture, memory runs out.

Flyweight splits the data in two:
- the **shared** part (species, color, texture), immutable, stored **once** per combination;
- the **unique** part (position), kept in each object, which only points to the shared part.

You will rarely need it in application code. It matters in games, maps, text editors (one shared object per font style instead of one per character) and anywhere you have very many small objects.

## Minimal example

```ts
type TreeType = { readonly species: string; readonly color: string; readonly texture: string };

const treeTypes = new Map<string, TreeType>();

function getTreeType(species: string, color: string): TreeType {
  const key = `${species}:${color}`;
  let type = treeTypes.get(key);
  if (!type) {
    type = Object.freeze({ species, color, texture: `${species}.png`.repeat(1000) }); // pretend this is big
    treeTypes.set(key, type);
  }
  return type;
}

type Tree = { x: number; y: number; type: TreeType };

const forest: Tree[] = [];
for (let i = 0; i < 100_000; i++) {
  const species = i % 2 === 0 ? 'oak' : 'pine';
  forest.push({ x: i % 500, y: Math.floor(i / 500), type: getTreeType(species, 'green') });
}

console.log(forest.length, 'trees,', treeTypes.size, 'tree types'); // 100000 trees, 2 tree types
console.log(forest[0].type === forest[2].type);                     // true: the same object, shared
```

100,000 trees, but only 2 textures in memory. `getTreeType` is a small [Factory](../../creational/factory/) with a cache: it creates a type only the first time it is asked for.

## Common mistakes

- **Mutable shared objects.** Change the color of one tree's type and you change it for 50,000 trees. Freeze shared objects (`Object.freeze`, `readonly`).
- **Using it without measuring.** Flyweight makes the code more complex. Use it when memory is a measured problem, not "just in case".
- **A cache that only grows.** If keys are many and keep changing, the `Map` never shrinks. Then you need a limit or a different strategy.
- **Unique data in the shared part.** If the position ends up in `TreeType`, it is no longer shared: every tree has its own again.

## Exercise

A text editor stores each character with its style. Write `styleFor(font, size, bold)` that returns **shared** style objects, then use it for the text `Hello world`, where `world` is bold. How many style objects are created?

<details>
<summary>Solution</summary>

```ts
type Style = Readonly<{ font: string; size: number; bold: boolean }>;

const styles = new Map<string, Style>();

function styleFor(font: string, size: number, bold: boolean): Style {
  const key = `${font}|${size}|${bold}`;
  let style = styles.get(key);
  if (!style) {
    style = Object.freeze({ font, size, bold });
    styles.set(key, style);
  }
  return style;
}

const text = 'Hello world';
const chars = [...text].map((char, i) => ({ char, style: styleFor('Inter', 14, i >= 6) }));

console.log(chars.length, 'characters,', styles.size, 'styles'); // 11 characters, 2 styles
```

Eleven characters, two styles. In a book with a million characters there would still be only a handful.

</details>

## Further reading

- [Prototype](../../creational/prototype/)
- [Proxy](../proxy/)
- [Refactoring Guru: Flyweight](https://refactoring.guru/design-patterns/flyweight)
