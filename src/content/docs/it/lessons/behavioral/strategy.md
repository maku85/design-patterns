---
title: Strategy
description: Scegliere un algoritmo a runtime senza catene di if/else.
sidebar:
  order: 1
---

## Cosa e perché

Hai più modi di fare la stessa cosa (calcolare uno sconto, ordinare una lista, esportare un file) e vuoi sceglierne uno al momento, senza che il codice chiamante debba conoscerli tutti.

Strategy separa **cosa** fare da **come** farlo: il "come" diventa un valore che passi come parametro.

## Il problema

```ts
function finalPrice(price: number, customerType: string): number {
  if (customerType === 'standard') return price;
  if (customerType === 'premium') return price * 0.9;
  if (customerType === 'employee') return price * 0.7;
  throw new Error(`Unknown customer type: ${customerType}`);
}
```

Ogni nuovo tipo di cliente ti obbliga a modificare questa funzione, e i test di tutti i casi restano legati tra loro.

## Esempio minimo

In TypeScript una strategia è semplicemente una funzione con una firma comune:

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

`finalPrice` non sa quante strategie esistono. Aggiungerne una significa scrivere una nuova funzione, senza toccare quelle esistenti.

La versione "classica" usa un'interfaccia con un metodo e una classe per ogni strategia. Serve quando la strategia ha uno stato o più metodi; altrimenti basta una funzione.

## Errori comuni

- **Classi per strategie senza stato.** `class PremiumDiscount implements Discount { apply(p) {...} }` è una funzione travestita.
- **La scelta della strategia resta un grande `switch`.** Spostala in un solo punto, per esempio una mappa: `const discounts: Record<CustomerType, Discount> = { standard, premium, employee }`.
- **Strategie con firme diverse.** Se una strategia ha bisogno di parametri che le altre non usano, l'astrazione è sbagliata.

## Esercizio

Scrivi `sort<T>(list: T[], compare: (a: T, b: T) => number): T[]` che restituisce una copia ordinata, e due strategie: per prezzo crescente e per nome, su oggetti `{ name: string; price: number }`.

<details>
<summary>Soluzione</summary>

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

`Array.prototype.sort` è già uno Strategy: la funzione di confronto è la strategia.

</details>

## Approfondimenti

- [Cosa sono i design pattern](../../introduction/)
- [Observer](../observer/)
- [Refactoring Guru: Strategy](https://refactoring.guru/design-patterns/strategy)
