---
title: Flyweight
description: Risparmiare memoria condividendo la parte comune di molti oggetti simili.
sidebar:
  order: 7
---

## Cosa e perché

Una mappa con 100.000 alberi. Ogni albero ha una posizione, che è unica, e una specie con il suo colore e la sua texture, che è la stessa per migliaia di alberi. Se ogni albero porta con sé la sua copia della texture, la memoria finisce.

Flyweight divide i dati in due:
- la parte **condivisa** (specie, colore, texture), immutabile, salvata **una volta** per ogni combinazione;
- la parte **unica** (la posizione), tenuta in ogni oggetto, che si limita a puntare alla parte condivisa.

Nel codice applicativo ti servirà di rado. Conta nei giochi, nelle mappe, negli editor di testo (un oggetto condiviso per ogni stile di carattere invece di uno per ogni lettera) e ovunque ci siano moltissimi oggetti piccoli.

## Esempio minimo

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

100.000 alberi, ma solo 2 texture in memoria. `getTreeType` è una piccola [Factory](../../creational/factory/) con una cache: crea un tipo solo la prima volta che viene richiesto.

## Errori comuni

- **Oggetti condivisi modificabili.** Cambi il colore del tipo di un albero e lo cambi per 50.000 alberi. Congela gli oggetti condivisi (`Object.freeze`, `readonly`).
- **Usarlo senza misurare.** Flyweight rende il codice più complesso. Usalo quando la memoria è un problema misurato, non "per sicurezza".
- **Una cache che cresce e basta.** Se le chiavi sono tante e cambiano di continuo, la `Map` non si riduce mai. Allora serve un limite o una strategia diversa.
- **Dati unici nella parte condivisa.** Se la posizione finisce in `TreeType`, non è più condivisa: ogni albero torna ad avere la sua.

## Esercizio

Un editor di testo salva ogni carattere con il suo stile. Scrivi `styleFor(font, size, bold)` che restituisce oggetti stile **condivisi**, poi usala per il testo `Hello world`, dove `world` è in grassetto. Quanti oggetti stile vengono creati?

<details>
<summary>Soluzione</summary>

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

Undici caratteri, due stili. In un libro con un milione di caratteri ce ne sarebbero comunque solo una manciata.

</details>

## Approfondimenti

- [Prototype](../../creational/prototype/)
- [Proxy](../proxy/)
- [Refactoring Guru: Flyweight](https://refactoring.guru/design-patterns/flyweight)
