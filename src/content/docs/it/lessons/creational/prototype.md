---
title: Prototype
description: Creare nuovi oggetti copiandone uno esistente, e la differenza tra copia superficiale e profonda.
sidebar:
  order: 4
---

## Cosa e perché

A volte il modo più semplice per avere un nuovo oggetto è copiarne uno che hai già e cambiare qualche campo: un tema basato su quello predefinito, un dato di test con un valore diverso, un nemico di un gioco basato su un modello.

Prototype significa esattamente questo: i nuovi oggetti si creano **clonandone** uno esistente (il prototipo). Il pattern in sé è semplice; la parte difficile, e il motivo per cui merita una lezione, è copiare nel modo giusto.

## Esempio minimo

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

L'operatore spread `{ ...obj }` copia solo il primo livello: `shallow.colors` e `baseTheme.colors` sono **lo stesso oggetto**. `structuredClone` (disponibile nei browser e in Node) copia tutti i livelli.

## Istanze di classi

`structuredClone` copia i dati, non le classi:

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

Qui la versione classica del pattern è ancora utile: un metodo `clone()`, scritto dalla classe stessa, che sa come copiare i propri campi.

## Errori comuni

- **Pensare che lo spread sia una copia profonda.** `{ ...obj }` e `[...array]` copiano un livello. Oggetti e array annidati restano condivisi.
- **`structuredClone` su istanze di classi.** Riottieni i dati, non i metodi. E con le funzioni lancia un errore.
- **`JSON.parse(JSON.stringify(obj))` come copia profonda.** Trasforma le `Date` in stringhe, perde `undefined`, `Map` e `Set`. Meglio `structuredClone`.
- **Un `clone()` che resta indietro.** Aggiungi un campo alla classe e dimentichi `clone()`: le copie lo perdono senza avvisare.

## Esercizio

Scrivi una classe `Playlist` con un `name` e un array `songs`, e un metodo `clone()` tale che aggiungere una canzone alla copia **non** cambi l'originale.

<details>
<summary>Soluzione</summary>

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

Qui basta `[...this.songs]` perché le canzoni sono stringhe. Se fossero oggetti, dovresti copiare anche quelli.

</details>

## Approfondimenti

- [Factory](../factory/)
- [Memento](../../behavioral/memento/): gli snapshot hanno la stessa trappola della copia superficiale
- [MDN: structuredClone (in inglese)](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone)
