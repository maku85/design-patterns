---
title: Composite
description: Trattare allo stesso modo elementi singoli e gruppi di elementi, per lavorare con gli alberi.
sidebar:
  order: 4
---

## Cosa e perché

Molte cose sono alberi: cartelle che contengono file e altre cartelle, menu con sottomenu, componenti grafici che contengono altri componenti, un ordine fatto di prodotti e di confezioni di prodotti.

Con Composite, gli elementi singoli ("foglie") e i gruppi ("composti") hanno la stessa interfaccia. Il codice che chiede "quanto sei grande?" non ha bisogno di sapere se sta parlando con un file o con una cartella: la cartella risponde chiedendolo ai suoi figli.

## Esempio minimo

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

A `Folder.size()` non importa se un figlio è un file o un'altra cartella: chiama `size()` e la ricorsione fa il resto.

## Errori comuni

- **Metodi che non hanno senso sulle foglie.** Mettere `add()` nell'interfaccia comune obbliga i file a implementarlo (e a lanciare un errore). Tienilo solo su `Folder`.
- **Cicli.** Una cartella aggiunta dentro se stessa fa ricorrere `size()` all'infinito. Se l'albero arriva dall'input dell'utente, controlla.
- **Ricalcolare tutto.** Nell'esempio, `print()` chiama `size()` a ogni livello, che ogni volta ripercorre il sottoalbero. Va bene per un albero piccolo; per quelli grandi, calcola le dimensioni una volta e passale in giù.
- **Classi quando bastano i dati.** In TypeScript un albero spesso è solo un dato più una funzione ricorsiva. È l'esercizio.

## Esercizio

Rappresenta lo stesso albero come **semplici dati**, con un tipo come questo:

```ts
type Entry =
  | { kind: 'file'; name: string; bytes: number }
  | { kind: 'folder'; name: string; children: Entry[] };
```

Scrivi `totalSize(entry: Entry): number` e provala su una cartella con un file e una sottocartella.

<details>
<summary>Soluzione</summary>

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

Il campo `kind` permette a TypeScript di sapere, dopo l'`if`, quale delle due forme hai davanti (si chiama *discriminated union*). I dati sono più facili da salvare come JSON e da inviare in rete; le classi sono più comode quando ogni nodo ha molto comportamento.

</details>

## Approfondimenti

- [Decorator](../decorator/)
- [Iterator](../../behavioral/iterator/): percorrere lo stesso albero con un generatore
- [Refactoring Guru: Composite](https://refactoring.guru/design-patterns/composite)
