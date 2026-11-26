---
title: Memento
description: Salvare e ripristinare lo stato di un oggetto senza esporre i suoi dettagli interni.
sidebar:
  order: 8
---

## Cosa e perché

Vuoi salvare lo stato di un oggetto e tornarci più tardi: un checkpoint in un gioco, "annulla modifiche" in un form, l'annulla in un editor. Ma i campi dell'oggetto sono privati, e devono restarlo.

Con Memento è l'oggetto stesso a creare uno **snapshot** del suo stato (il memento) e a sapere come ripristinarlo. Chi conserva gli snapshot (una cronologia, uno slot di salvataggio) può tenerli ma non guardarci dentro né modificarli.

## Esempio minimo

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

`text` e `cursor` restano privati: da fuori, uno snapshot è qualcosa che puoi solo tenere e restituire.

**Memento o [Command](../command/)?** Tutti e due ti danno l'annulla. Command salva *come annullare ogni azione*: poca memoria, ma ogni azione ha bisogno di un `undo()` corretto. Memento salva *l'intero stato*: semplice e sempre corretto, ma ogni snapshot costa memoria.

## Errori comuni

- **Snapshot superficiali.** Se lo stato contiene array o oggetti, uno snapshot che copia solo i riferimenti cambia insieme all'originale. Vedi [Prototype](../../creational/prototype/).
- **Cronologia illimitata.** Gli snapshot di uno stato grande, uno per ogni tasto premuto, riempiono la memoria. Tieni solo gli ultimi N.
- **Snapshot modificabili.** Se altri possono modificare uno snapshot, ripristinarlo può riportare uno stato che non è mai esistito. `Object.freeze` e `readonly` lo impediscono.
- **Salvare ciò che non si può ripristinare.** Connessioni aperte, timer e l'ora corrente non tornano con uno snapshot.

## Esercizio

Scrivi una `SnapshotHistory<T>` generica che tiene **al massimo `limit`** snapshot: `push(snapshot)` ne aggiunge uno e scarta il più vecchio se sono troppi, `pop()` restituisce il più recente, e `size` dice quanti ce ne sono.

<details>
<summary>Soluzione</summary>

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

## Approfondimenti

- [Command](../command/)
- [Prototype](../../creational/prototype/)
- [Refactoring Guru: Memento](https://refactoring.guru/design-patterns/memento)
