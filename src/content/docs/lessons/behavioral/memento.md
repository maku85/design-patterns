---
title: Memento
description: Save and restore an object's state without exposing its internals.
sidebar:
  order: 8
---

## What and why

You want to save an object's state and go back to it later: a checkpoint in a game, "discard changes" in a form, undo in an editor. But the object's fields are private, and they should stay that way.

With Memento, the object itself creates a **snapshot** of its state (the memento) and knows how to restore it. Whoever keeps the snapshots (a history, a save slot) can store them but not look inside or change them.

## Minimal example

```ts
type EditorSnapshot = { readonly text: string; readonly cursor: number };

class Editor {
  private text = '';
  private cursor = 0;

  type(chars: string) {
    this.text = this.text.slice(0, this.cursor) + chars + this.text.slice(this.cursor);
    this.cursor += chars.length;
  }

  moveTo(position: number) {
    this.cursor = Math.max(0, Math.min(position, this.text.length));
  }

  save(): EditorSnapshot {
    return Object.freeze({ text: this.text, cursor: this.cursor });
  }

  restore(snapshot: EditorSnapshot) {
    this.text = snapshot.text;
    this.cursor = snapshot.cursor;
  }

  toString() {
    return `${this.text.slice(0, this.cursor)}|${this.text.slice(this.cursor)}`; // | is the cursor
  }
}

const editor = new Editor();
editor.type('Hello');
const checkpoint = editor.save();

editor.moveTo(0);
editor.type('Oops ');
console.log(editor.toString()); // Oops |Hello

editor.restore(checkpoint);
console.log(editor.toString()); // Hello|
```

`text` and `cursor` stay private: from outside, a snapshot is something you can only keep and give back.

**Memento or [Command](../command/)?** Both give you undo. Command stores *how to undo each action*: little memory, but every action needs a correct `undo()`. Memento stores *the whole state*: simple and always correct, but each snapshot costs memory.

## Common mistakes

- **Shallow snapshots.** If the state contains arrays or objects, a snapshot that copies only references changes along with the original. See [Prototype](../../creational/prototype/).
- **Unlimited history.** Snapshots of a large state, one per keystroke, fill the memory. Keep only the last N.
- **Mutable snapshots.** If others can change a snapshot, restoring it may bring back a state that never existed. `Object.freeze` and `readonly` prevent it.
- **Saving what cannot be restored.** Open connections, timers and the current time do not come back with a snapshot.

## Exercise

Write a generic `SnapshotHistory<T>` that keeps **at most `limit`** snapshots: `push(snapshot)` adds one and drops the oldest if there are too many, `pop()` returns the most recent one, and `size` tells how many there are.

<details>
<summary>Solution</summary>

```ts
class SnapshotHistory<T> {
  private snapshots: T[] = [];
  private limit: number;

  constructor(limit: number) {
    this.limit = limit;
  }

  push(snapshot: T) {
    this.snapshots.push(snapshot);
    if (this.snapshots.length > this.limit) this.snapshots.shift(); // drop the oldest
  }

  pop(): T | undefined {
    return this.snapshots.pop();
  }

  get size() {
    return this.snapshots.length;
  }
}

const saves = new SnapshotHistory<EditorSnapshot>(2);
const notes = new Editor();

for (const word of ['one ', 'two ', 'three ']) {
  notes.type(word);
  saves.push(notes.save());
}
console.log(saves.size); // 2: the "one " snapshot was dropped

saves.pop(); // the latest snapshot ("one two three ") is the current state: skip it
notes.restore(saves.pop()!);
console.log(notes.toString()); // one two |
```

</details>

## Further reading

- [Command](../command/)
- [Prototype](../../creational/prototype/)
- [Refactoring Guru: Memento](https://refactoring.guru/design-patterns/memento)
