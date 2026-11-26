---
title: Iterator
description: Walk through a collection without knowing how it is stored, with for...of and generators.
sidebar:
  order: 5
---

## What and why

Code that uses a collection should not need to know whether it is an array, a tree, a range of numbers or pages coming from an API. It only wants "give me the next item, until there are none left".

That is the Iterator pattern. In TypeScript it is built into the language: any object that implements `[Symbol.iterator]` works with `for...of`, spread (`[...x]`) and `Array.from`. And **generators** (`function*`) are the easiest way to write one.

## Minimal example

```ts
class NumberRange implements Iterable<number> {
  private start: number;
  private end: number;
  private step: number;

  constructor(start: number, end: number, step = 1) {
    this.start = start;
    this.end = end;
    this.step = step;
  }

  *[Symbol.iterator](): Generator<number> {
    for (let value = this.start; value < this.end; value += this.step) yield value;
  }
}

console.log([...new NumberRange(0, 10, 2)]); // [ 0, 2, 4, 6, 8 ]

for (const n of new NumberRange(1, 4)) console.log(n); // 1, 2, 3
```

`yield` hands out one value and pauses the function until the next one is asked for.

## Lazy sequences

Because values are produced one at a time, a generator can even be infinite. You take only what you need:

```ts
function* naturals(): Generator<number> {
  let n = 1;
  while (true) yield n++;
}

function* take<T>(items: Iterable<T>, count: number): Generator<T> {
  if (count <= 0) return;
  let taken = 0;
  for (const item of items) {
    yield item;
    if (++taken >= count) return;
  }
}

console.log([...take(naturals(), 5)]); // [ 1, 2, 3, 4, 5 ]
```

## Common mistakes

- **Spreading an infinite iterator.** `[...naturals()]` never ends. Always limit it first, as `take` does.
- **Reusing a generator object.** A generator can be walked through only once: a second `for...of` on the same object finds it already finished. An *iterable* like `NumberRange` instead creates a new iterator every time.
- **Changing the collection while iterating.** Adding or removing items during a `for...of` gives surprising results. Collect the changes and apply them after.
- **Building a huge array just to loop over it.** If you only need to go through items once, a generator avoids keeping them all in memory.

## Exercise

Using the tree type from the [Composite](../../structural/composite/) lesson:

```ts
type Entry =
  | { kind: 'file'; name: string; bytes: number }
  | { kind: 'folder'; name: string; children: Entry[] };

const tree: Entry = {
  kind: 'folder',
  name: 'project',
  children: [
    { kind: 'file', name: 'README.md', bytes: 1200 },
    { kind: 'folder', name: 'src', children: [{ kind: 'file', name: 'index.ts', bytes: 3400 }] },
  ],
};
```

Write a generator `fileNames(entry)` that yields the name of every file in the tree, at any depth.

<details>
<summary>Solution</summary>

```ts
function* fileNames(entry: Entry): Generator<string> {
  if (entry.kind === 'file') {
    yield entry.name;
    return;
  }
  for (const child of entry.children) yield* fileNames(child);
}

console.log([...fileNames(tree)]); // [ 'README.md', 'index.ts' ]
```

`yield*` hands out, one by one, all the values of another iterator: here, the one for the subfolder.

</details>

## Further reading

- [Composite](../../structural/composite/)
- [Chain of Responsibility](../chain-of-responsibility/)
- [MDN: Iteration protocols](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols)
