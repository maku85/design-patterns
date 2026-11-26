---
title: Prototype
description: Create new objects by copying an existing one, and the difference between shallow and deep copies.
sidebar:
  order: 4
---

## What and why

Sometimes the easiest way to get a new object is to copy one you already have and change a few fields: a theme based on the default one, a test fixture with one different value, a game enemy based on a template.

Prototype means exactly that: new objects are created by **cloning** an existing one (the prototype). The pattern itself is simple; the hard part, and the reason it deserves a lesson, is copying correctly.

## Minimal example

```ts
type Theme = {
  name: string;
  colors: { background: string; text: string };
  fontSizes: number[];
};

const baseTheme: Theme = {
  name: 'light',
  colors: { background: '#ffffff', text: '#111111' },
  fontSizes: [12, 14, 18],
};

// Shallow copy: top-level fields are copied, nested objects are SHARED
const shallow = { ...baseTheme, name: 'shallow' };
shallow.colors.background = '#000000';
console.log(baseTheme.colors.background); // #000000: the original changed too!

baseTheme.colors.background = '#ffffff'; // put it back

// Deep copy: nested objects are copied too
const dark = structuredClone(baseTheme);
dark.name = 'dark';
dark.colors.background = '#111111';
console.log(baseTheme.colors.background, dark.colors.background); // #ffffff #111111
```

The spread operator `{ ...obj }` copies only the first level: `shallow.colors` and `baseTheme.colors` are **the same object**. `structuredClone` (built into browsers and Node) copies all levels.

## Class instances

`structuredClone` copies data, not classes:

```ts
class Point {
  x: number;
  y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  clone(): Point {
    return new Point(this.x, this.y);
  }

  toString() {
    return `(${this.x}, ${this.y})`;
  }
}

const point = new Point(1, 2);
console.log(structuredClone(point) instanceof Point); // false: the result is a plain object, without methods
console.log(point.clone().toString());               // (1, 2)
```

This is where the classic version of the pattern is still useful: a `clone()` method, written by the class itself, that knows how to copy its own fields.

## Common mistakes

- **Thinking a spread is a deep copy.** `{ ...obj }` and `[...array]` copy one level. Nested objects and arrays are shared.
- **`structuredClone` on class instances.** You get the data back, not the methods. It also throws on functions.
- **`JSON.parse(JSON.stringify(obj))` as a deep copy.** It turns `Date` into strings, drops `undefined`, `Map` and `Set`. Prefer `structuredClone`.
- **A `clone()` that falls behind.** Add a field to the class and forget `clone()`, and copies silently lose it.

## Exercise

Write a `Playlist` class with a `name` and a `songs` array, and a `clone()` method such that adding a song to the copy does **not** change the original.

<details>
<summary>Solution</summary>

```ts
class Playlist {
  name: string;
  songs: string[];

  constructor(name: string, songs: string[]) {
    this.name = name;
    this.songs = songs;
  }

  clone(): Playlist {
    return new Playlist(this.name, [...this.songs]); // copy the array, do not share it
  }
}

const original = new Playlist('Focus', ['Song A', 'Song B']);
const copy = original.clone();
copy.songs.push('Song C');

console.log(original.songs.length, copy.songs.length); // 2 3
```

`[...this.songs]` is enough here because the songs are strings. If they were objects, you would have to copy them too.

</details>

## Further reading

- [Factory](../factory/)
- [Memento](../../behavioral/memento/): snapshots have the same shallow-copy trap
- [MDN: structuredClone](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone)
