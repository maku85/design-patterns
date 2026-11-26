---
title: Visitor
description: Aggiungere nuove operazioni a un insieme fisso di tipi senza modificarli.
sidebar:
  order: 11
---

## Cosa e perché

Hai un insieme fisso di tipi (cerchi e rettangoli; i tipi di nodo di un albero sintattico) e continui ad aggiungere **operazioni** su di essi: area, descrizione, esportazione in SVG, ridimensionamento. Mettere ogni operazione come metodo in ogni classe significa toccare tutte le classi ogni volta.

Visitor sposta ogni operazione in un oggetto a sé, con un metodo per ogni tipo. A ogni classe basta un metodo `accept(visitor)` che chiama quello giusto. Nuova operazione = nuovo visitor, nessuna classe modificata.

## Esempio minimo

```ts
interface ShapeVisitor<R> {
  circle(shape: Circle): R;
  rectangle(shape: Rectangle): R;
}

interface Shape {
  accept<R>(visitor: ShapeVisitor<R>): R;
}

class Circle implements Shape {
  readonly radius: number;

  constructor(radius: number) {
    this.radius = radius;
  }

  accept<R>(visitor: ShapeVisitor<R>): R {
    return visitor.circle(this);
  }
}

class Rectangle implements Shape {
  readonly width: number;
  readonly height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  accept<R>(visitor: ShapeVisitor<R>): R {
    return visitor.rectangle(this);
  }
}

const area: ShapeVisitor<number> = {
  circle: (c) => Math.PI * c.radius ** 2,
  rectangle: (r) => r.width * r.height,
};

const describe: ShapeVisitor<string> = {
  circle: (c) => `circle r=${c.radius}`,
  rectangle: (r) => `rectangle ${r.width}x${r.height}`,
};

const shapes: Shape[] = [new Circle(1), new Rectangle(2, 3)];
for (const shape of shapes) console.log(shape.accept(describe), '→', shape.accept(area).toFixed(2));
// circle r=1 → 3.14
// rectangle 2x3 → 6.00
```

Se aggiungi un tipo (`Triangle`), TypeScript ti obbliga ad aggiungerlo a `ShapeVisitor`, e poi segnala un errore in ogni visitor che non lo gestisce ancora.

## Il modo TypeScript

Con dati invece di classi, un tipo union e un oggetto con una funzione per ogni `kind` fanno lo stesso lavoro, senza `accept`:

```ts
type Figure = { kind: 'circle'; radius: number } | { kind: 'square'; side: number };

type Handlers<R> = { [K in Figure['kind']]: (figure: Extract<Figure, { kind: K }>) => R };

function visit<R>(figure: Figure, handlers: Handlers<R>): R {
  // TypeScript cannot link figure.kind to the right handler type by itself, hence the cast
  return (handlers[figure.kind] as (figure: Figure) => R)(figure);
}

const perimeter: Handlers<number> = {
  circle: (c) => 2 * Math.PI * c.radius,
  square: (s) => 4 * s.side,
};

console.log(visit({ kind: 'square', side: 2 }, perimeter)); // 8
```

## Errori comuni

- **Usarlo quando i tipi cambiano spesso.** Visitor rende economiche le nuove *operazioni* e costosi i nuovi *tipi* (ogni visitor va modificato). Se aggiungi tipi più spesso che operazioni, i metodi normali sono meglio.
- **Visitor che hanno bisogno di dati privati.** Un visitor vede solo quello che le classi espongono. Se gli servono i dettagli interni, finisci per rendere tutto pubblico.
- **Tutta la cerimonia per una semplice union.** Per pochi tipi in TypeScript, uno `switch` su `kind` (come in [Interpreter](../interpreter/)) spesso basta.

## Esercizio

Scrivi `scaled(factor)`: una funzione che restituisce un visitor che crea una **nuova** forma, `factor` volte più grande, senza modificare `Circle` o `Rectangle`. Usala per raddoppiare ogni forma in `shapes` e stampa il risultato con `describe`.

<details>
<summary>Soluzione</summary>

```ts
function scaled(factor: number): ShapeVisitor<Shape> {
  return {
    circle: (c) => new Circle(c.radius * factor),
    rectangle: (r) => new Rectangle(r.width * factor, r.height * factor),
  };
}

const bigger = shapes.map((shape) => shape.accept(scaled(2)));
for (const shape of bigger) console.log(shape.accept(describe));
// circle r=2
// rectangle 4x6
```

Un visitor può restituire qualunque cosa, anche nuovi oggetti degli stessi tipi.

</details>

## Approfondimenti

- [Interpreter](../interpreter/)
- [Composite](../../structural/composite/): i visitor si usano spesso per percorrere alberi composite
- [Refactoring Guru: Visitor](https://refactoring.guru/design-patterns/visitor)
