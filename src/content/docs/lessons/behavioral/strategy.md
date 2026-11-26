---
title: Strategy
description: Choose an algorithm at runtime without if/else chains.
sidebar:
  order: 1
---

## What and why

You have several ways to do the same thing (compute a discount, sort a list, export a file) and want to pick one at runtime, without the calling code having to know all of them.

Strategy separates **what** to do from **how** to do it: the "how" becomes a value you pass as a parameter.

## The problem

```ts
function finalPrice(price: number, customerType: string): number {
  if (customerType === 'standard') return price;
  if (customerType === 'premium') return price * 0.9;
  if (customerType === 'employee') return price * 0.7;
  throw new Error(`Unknown customer type: ${customerType}`);
}
```

Every new customer type forces you to change this function, and the tests for all cases are tied together.

## Minimal example

In TypeScript a strategy is simply a function with a shared signature:

```ts
type Discount = (price: number) => number;

const standard: Discount = (p) => p;
const premium: Discount = (p) => p * 0.9;
const employee: Discount = (p) => p * 0.7;

function finalPrice(price: number, discount: Discount): number {
  return Math.round(discount(price) * 100) / 100;
}

console.log(finalPrice(100, premium));  // 90
console.log(finalPrice(100, employee)); // 70
```

`finalPrice` does not know how many strategies exist. Adding one means writing a new function, without touching the existing ones.

The "classic" version uses an interface with one method and a class per strategy. It is useful when the strategy has state or several methods; otherwise a function is enough.

## Common mistakes

- **Classes for stateless strategies.** `class PremiumDiscount implements Discount { apply(p) {...} }` is a function in disguise.
- **Choosing the strategy is still a big `switch`.** Move it to a single place, for example a map: `const discounts: Record<CustomerType, Discount> = { standard, premium, employee }`.
- **Strategies with different signatures.** If one strategy needs parameters the others do not use, the abstraction is wrong.

## Exercise

Write `sort<T>(list: T[], compare: (a: T, b: T) => number): T[]` that returns a sorted copy, and two strategies: by ascending price and by name, on objects `{ name: string; price: number }`.

<details>
<summary>Solution</summary>

```ts
type Product = { name: string; price: number };

const byPrice = (a: Product, b: Product) => a.price - b.price;
const byName = (a: Product, b: Product) => a.name.localeCompare(b.name);

function sort<T>(list: T[], compare: (a: T, b: T) => number): T[] {
  return [...list].sort(compare);
}

const products = [
  { name: 'Mug', price: 8 },
  { name: 'Diary', price: 15 },
  { name: 'Pen', price: 2 },
];
console.log(sort(products, byPrice).map((p) => p.name)); // Pen, Mug, Diary
console.log(sort(products, byName).map((p) => p.name));  // Diary, Mug, Pen
```

`Array.prototype.sort` is already a Strategy: the compare function is the strategy.

</details>

## Further reading

- [What design patterns are](../../introduction/)
- [Observer](../observer/)
- [Refactoring Guru: Strategy](https://refactoring.guru/design-patterns/strategy)
