---
title: Singleton
description: Garantire un'unica istanza condivisa, e perché spesso è una cattiva idea.
sidebar:
  order: 3
---

## Cosa e perché

Alcune cose dovrebbero esistere una sola volta in un programma: la configurazione, un logger, un pool di connessioni al database. Singleton garantisce che ci sia una sola istanza e dà a tutti accesso a quella.

È il pattern più conosciuto e anche il più criticato: imparerai come scriverlo e, soprattutto, quando non farlo.

## La versione classica

```ts
class AppConfig {
  private static instance?: AppConfig;
  readonly values = new Map<string, string>();

  private constructor() {} // nobody outside can call new AppConfig()

  static getInstance(): AppConfig {
    if (!AppConfig.instance) AppConfig.instance = new AppConfig();
    return AppConfig.instance;
  }
}

const a = AppConfig.getInstance();
const b = AppConfig.getInstance();
a.values.set('theme', 'dark');

console.log(b.values.get('theme')); // dark
console.log(a === b);               // true
```

## Il modo TypeScript

In TypeScript (e JavaScript) quella classe serve di rado. Un modulo viene eseguito **una sola volta**, per quanti file lo importino, quindi quello che esporta è già un'unica istanza condivisa:

```ts
// config.ts
export const config = new Map<string, string>();

// any other file:
// import { config } from './config';
```

Stesso risultato, senza classe e senza `getInstance()`.

## Errori comuni

- **Stato globale travestito.** Qualunque parte del codice può leggere e modificare un singleton, quindi un bug in un punto si manifesta altrove.
- **Difficile da testare.** I test condividono la stessa istanza: quello che scrive un test, lo legge il successivo. E non puoi sostituirla con una finta.
- **Dipendenze nascoste.** Una funzione che chiama `AppConfig.getInstance()` al suo interno non dice, nella sua firma, che ha bisogno della configurazione.
- **"Una sola" non è sempre garantito.** Con due copie dello stesso pacchetto in `node_modules`, o con l'hot reload, puoi ritrovarti con due istanze.

La soluzione per quasi tutti questi problemi: crea l'istanza una volta, all'avvio, e **passala** a chi ne ha bisogno (dependency injection). L'istanza resta una, ma la dipendenza è visibile e sostituibile.

## Esercizio

Questa funzione è difficile da testare perché legge direttamente il singleton:

```ts
function greetFromSingleton(): string {
  return `Hello, ${AppConfig.getInstance().values.get('name') ?? 'stranger'}!`;
}
```

Riscrivila come `greet(config)`, che riceve la configurazione come parametro, e chiamala con due configurazioni diverse.

<details>
<summary>Soluzione</summary>

```ts
function greet(config: Map<string, string>): string {
  return `Hello, ${config.get('name') ?? 'stranger'}!`;
}

console.log(greet(new Map([['name', 'Ada']]))); // Hello, Ada!
console.log(greet(new Map()));                  // Hello, stranger!
```

L'applicazione continua a passare l'unica istanza reale (`greet(AppConfig.getInstance().values)`), ma un test può passare quello che vuole.

</details>

## Approfondimenti

- [Builder](../builder/)
- [Facade](../../structural/facade/)
- [Refactoring Guru: Singleton](https://refactoring.guru/design-patterns/singleton)
