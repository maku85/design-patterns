---
title: Visitor
description: Add new operations to a fixed set of types without changing them.
sidebar:
  order: 11
---

## What and why

You have a fixed set of types (circles and rectangles; the node types of a syntax tree) and you keep adding **operations** on them: area, description, export to SVG, scaling. Putting every operation as a method in every class means touching all the classes each time.

Visitor moves each operation into its own object, with one method per type. Each class only needs an `accept(visitor)` method that calls the right one. New operation = new visitor, no class changes.

## Minimal example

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

If you add a type (`Triangle`), TypeScript makes you add it to `ShapeVisitor`, and then shows an error in every visitor that does not handle it yet.

## The TypeScript way

With data instead of classes, a union type and an object with one function per `kind` do the same job, without `accept`:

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

## Common mistakes

- **Using it when the types change often.** Visitor makes new *operations* cheap and new *types* expensive (every visitor must change). If you add types more often than operations, normal methods are better.
- **Visitors that need private data.** A visitor sees only what the classes expose. If it needs internals, you end up making everything public.
- **The full ceremony for a simple union.** For a few types in TypeScript, a `switch` on `kind` (as in [Interpreter](../interpreter/)) is often enough.

## Exercise

Write `scaled(factor)`: a function that returns a visitor which creates a **new** shape, `factor` times bigger, without changing `Circle` or `Rectangle`. Use it to double every shape in `shapes` and print the result with `describe`.

<details>
<summary>Solution</summary>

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

A visitor can return anything, even new objects of the same types.

</details>

## Further reading

- [Interpreter](../interpreter/)
- [Composite](../../structural/composite/): visitors are often used to walk composite trees
- [Refactoring Guru: Visitor](https://refactoring.guru/design-patterns/visitor)
