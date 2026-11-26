---
title: Decorator
description: Aggiungere comportamento attorno a un oggetto o a una funzione senza modificarli, e impilarlo a strati.
sidebar:
  order: 2
---

## Cosa e perché

Hai una funzione che funziona, e vuoi aggiungerle qualcosa attorno: registrare le chiamate, mettere in cache i risultati, riprovare in caso di errore. Non vuoi modificare la funzione stessa (magari non è tua, o vuoi il comportamento in più solo in certi punti).

Un Decorator avvolge l'originale con **la stessa interfaccia** e aggiunge comportamento prima o dopo la chiamata. Poiché il risultato ha la stessa forma dell'originale, puoi avvolgerlo di nuovo: i decorator si impilano.

## Esempio minimo

In TypeScript il decorator più semplice è una funzione che riceve una funzione e ne restituisce una nuova:

```ts
type Fn<A extends unknown[], R> = (...args: A) => R;

function withLogging<A extends unknown[], R>(name: string, fn: Fn<A, R>): Fn<A, R> {
  return (...args) => {
    console.log(`${name}(${args.join(', ')})`);
    return fn(...args);
  };
}

function withCache<A extends unknown[], R>(fn: Fn<A, R>): Fn<A, R> {
  const cache = new Map<string, R>();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key)!;
  };
}

const slowSquare = (n: number) => n * n;
const square = withCache(withLogging('slowSquare', slowSquare));

console.log(square(4)); // logs "slowSquare(4)", then 16
console.log(square(4)); // 16, straight from the cache: no log
```

L'ordine conta: `withCache` è lo strato esterno, quindi una chiamata già in cache non arriva mai a `withLogging`. Scambiali e ogni chiamata viene registrata, in cache o no.

La stessa idea funziona con gli oggetti: una classe che implementa la stessa interfaccia, tiene l'oggetto originale e gli inoltra le chiamate, aggiungendo qualcosa lungo la strada.

:::note
TypeScript ha anche una sintassi `@decorator` per classi e metodi. Applica la stessa idea a livello di linguaggio, e framework come Angular e NestJS la usano molto. Non ti serve per usare il pattern.
:::

## Errori comuni

- **L'ordine sbagliato.** Il logging fuori dalla cache registra tutto; dentro registra solo le chiamate vere. Decidi quale dei due vuoi.
- **Chiavi di cache fragili.** `JSON.stringify` dà chiavi diverse per `{ a: 1, b: 2 }` e `{ b: 2, a: 1 }`, e non gestisce le funzioni. Va bene per numeri e stringhe, non per tutto.
- **Cambiare la firma.** Se la funzione decorata riceve parametri diversi, non è più un sostituto diretto: è un [Adapter](../adapter/).
- **Troppi strati.** Cinque involucri rendono difficili da leggere gli stack trace. Raggruppa i comportamenti che vanno sempre insieme.

## Esercizio

Scrivi `withRetry(fn, attempts)` per funzioni **asincrone**: chiama `fn` e, se la promise viene rifiutata, riprova, fino a `attempts` volte, registrando ogni volta `Attempt N failed`. Se tutti i tentativi falliscono, rifiuta con l'ultimo errore.

Provala con una funzione che fallisce le prime due volte e riesce alla terza.

<details>
<summary>Soluzione</summary>

```ts
function withRetry<A extends unknown[], R>(fn: (...args: A) => Promise<R>, attempts: number) {
  return async (...args: A): Promise<R> => {
    let lastError: unknown;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        return await fn(...args);
      } catch (error) {
        lastError = error;
        console.log(`Attempt ${attempt} failed`);
      }
    }
    throw lastError;
  };
}

let calls = 0;
const flaky = async () => {
  calls++;
  if (calls < 3) throw new Error('timeout');
  return 'ok';
};

withRetry(flaky, 5)().then(console.log); // Attempt 1 failed, Attempt 2 failed, ok
```

L'`await` dentro il `try` è importante: senza, la promise rifiutata verrebbe restituita così com'è e il `catch` non vedrebbe mai l'errore.

</details>

## Approfondimenti

- [Adapter](../adapter/)
- [Facade](../facade/)
- [Refactoring Guru: Decorator](https://refactoring.guru/design-patterns/decorator)
