---
title: Iterator
description: Percorrere una collezione senza sapere come è memorizzata, con for...of e i generatori.
sidebar:
  order: 5
---

## Cosa e perché

Il codice che usa una collezione non dovrebbe sapere se si tratta di un array, di un albero, di un intervallo di numeri o di pagine che arrivano da un'API. Vuole solo "dammi il prossimo elemento, finché ce ne sono".

Questo è il pattern Iterator. In TypeScript è integrato nel linguaggio: qualunque oggetto che implementa `[Symbol.iterator]` funziona con `for...of`, con lo spread (`[...x]`) e con `Array.from`. E i **generatori** (`function*`) sono il modo più semplice per scriverne uno.

## Esempio minimo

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

`yield` consegna un valore e mette in pausa la funzione finché non viene chiesto il successivo.

## Sequenze pigre

Poiché i valori vengono prodotti uno alla volta, un generatore può anche essere infinito. Prendi solo quello che ti serve:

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

## Errori comuni

- **Fare lo spread di un iteratore infinito.** `[...naturals()]` non finisce mai. Limitalo sempre prima, come fa `take`.
- **Riusare un oggetto generatore.** Un generatore si può percorrere una volta sola: un secondo `for...of` sullo stesso oggetto lo trova già finito. Un *iterabile* come `NumberRange` invece crea un nuovo iteratore ogni volta.
- **Modificare la collezione mentre la percorri.** Aggiungere o togliere elementi durante un `for...of` dà risultati sorprendenti. Raccogli le modifiche e applicale dopo.
- **Costruire un array enorme solo per scorrerlo.** Se devi solo passare sugli elementi una volta, un generatore evita di tenerli tutti in memoria.

## Esercizio

Usando il tipo di albero della lezione su [Composite](../../structural/composite/):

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

Scrivi un generatore `fileNames(entry)` che produce il nome di ogni file dell'albero, a qualunque profondità.

<details>
<summary>Soluzione</summary>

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

`yield*` consegna, uno per uno, tutti i valori di un altro iteratore: qui, quello della sottocartella.

</details>

## Approfondimenti

- [Composite](../../structural/composite/)
- [Chain of Responsibility](../chain-of-responsibility/)
- [MDN: Iteration protocols (in inglese)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols)
