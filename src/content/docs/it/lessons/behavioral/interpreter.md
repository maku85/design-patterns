---
title: Interpreter
description: Rappresentare le regole di un piccolo linguaggio come un albero, e valutarlo.
sidebar:
  order: 9
---

## Cosa e perché

A volte gli utenti devono scrivere piccole regole: una formula di prezzo (`price * quantity + shipping`), un filtro (`age > 18 and country = "IT"`), una condizione in un flusso di lavoro. Non vuoi cambiare il codice per ogni nuova regola.

Il pattern Interpreter rappresenta ogni regola come un **albero** di piccoli pezzi (numeri, variabili, operazioni), e la valuta percorrendo l'albero. Ogni tipo di pezzo sa calcolare il proprio valore.

Trasformare il *testo* nell'albero (il parsing) è un problema separato, e non fa parte del pattern. Qui l'albero lo costruiamo a mano.

## Esempio minimo

```ts
type Expr =
  | { kind: 'num'; value: number }
  | { kind: 'var'; name: string }
  | { kind: 'add'; left: Expr; right: Expr }
  | { kind: 'mul'; left: Expr; right: Expr };

function evaluate(expr: Expr, vars: Record<string, number>): number {
  switch (expr.kind) {
    case 'num':
      return expr.value;
    case 'var': {
      const value = vars[expr.name];
      if (value === undefined) throw new Error(`Unknown variable: ${expr.name}`);
      return value;
    }
    case 'add':
      return evaluate(expr.left, vars) + evaluate(expr.right, vars);
    case 'mul':
      return evaluate(expr.left, vars) * evaluate(expr.right, vars);
  }
}

// price * quantity + shipping
const total: Expr = {
  kind: 'add',
  left: { kind: 'mul', left: { kind: 'var', name: 'price' }, right: { kind: 'var', name: 'quantity' } },
  right: { kind: 'var', name: 'shipping' },
};

console.log(evaluate(total, { price: 10, quantity: 3, shipping: 5 })); // 35
```

Lo stesso albero si può valutare con variabili diverse, salvare come JSON o mostrare all'utente. Nel libro originale ogni tipo di pezzo è una classe con un metodo `interpret()`; in TypeScript la forma abituale è un tipo union con uno `switch`.

## Errori comuni

- **Scrivere così un vero linguaggio di programmazione.** Per qualunque cosa più grande di qualche regola, usa una libreria di parsing esistente o un linguaggio esistente (JSON Logic, un motore JavaScript isolato).
- **Usare `eval()` al suo posto.** Valutare il testo dell'utente come JavaScript permette all'utente di eseguire qualunque codice sulla tua macchina. Un interprete capisce solo quello che hai permesso tu.
- **Dimenticare gli errori.** Variabili sconosciute, divisione per zero, un albero troppo profondo: l'interprete deve fallire con un messaggio chiaro, non con `NaN`.

## Esercizio

Scrivi `toText(expr)` che ritrasforma l'albero in testo leggibile, con le parentesi. Per l'esempio qui sopra deve stampare `((price * quantity) + shipping)`.

<details>
<summary>Soluzione</summary>

```ts
function toText(expr: Expr): string {
  switch (expr.kind) {
    case 'num':
      return String(expr.value);
    case 'var':
      return expr.name;
    case 'add':
      return `(${toText(expr.left)} + ${toText(expr.right)})`;
    case 'mul':
      return `(${toText(expr.left)} * ${toText(expr.right)})`;
  }
}

console.log(toText(total)); // ((price * quantity) + shipping)
```

`evaluate` e `toText` sono due modi diversi di "interpretare" lo stesso albero. Aggiungere nuove operazioni su un insieme fisso di tipi è proprio il problema di cui si occupa [Visitor](../visitor/).

</details>

## Approfondimenti

- [Composite](../../structural/composite/): l'albero delle espressioni è un composite
- [Visitor](../visitor/)
- [Wikipedia: Interpreter pattern](https://en.wikipedia.org/wiki/Interpreter_pattern)
