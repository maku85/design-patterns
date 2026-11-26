---
title: Abstract Factory
description: Creare famiglie di oggetti collegati che devono essere usati insieme.
sidebar:
  order: 5
---

## Cosa e perché

A volte gli oggetti arrivano in **famiglie** che devono combaciare: i pulsanti e le finestre di dialogo dello stesso tema grafico, il database e la cache dello stesso ambiente (quelli veri in produzione, quelli in memoria nei test). Mescolarli (un pulsante scuro in una finestra chiara, un database vero con una cache finta) è un bug.

Una Abstract Factory è un oggetto con un metodo di creazione per ogni prodotto della famiglia. Scegli una factory una volta, e tutto quello che crea è coerente.

La differenza con [Factory](../factory/): una Factory crea **un** tipo di oggetto; una Abstract Factory crea **più tipi** che devono andare d'accordo.

## Esempio minimo

```ts
interface Button {
  render(): string;
}

interface Dialog {
  render(message: string): string;
}

interface UiFactory {
  createButton(label: string): Button;
  createDialog(): Dialog;
}

const graphicUi: UiFactory = {
  createButton: (label) => ({ render: () => `[ ${label} ]` }),
  createDialog: () => ({ render: (message) => `+-- ${message} --+` }),
};

const terminalUi: UiFactory = {
  createButton: (label) => ({ render: () => `<${label.toUpperCase()}>` }),
  createDialog: () => ({ render: (message) => `*** ${message} ***` }),
};

function confirmScreen(ui: UiFactory): string {
  const dialog = ui.createDialog();
  const ok = ui.createButton('ok');
  return `${dialog.render('Delete file?')} ${ok.render()}`;
}

console.log(confirmScreen(graphicUi));  // +-- Delete file? --+ [ ok ]
console.log(confirmScreen(terminalUi)); // *** Delete file? *** <OK>
```

`confirmScreen` non può mescolare i due stili nemmeno per sbaglio: ha una sola factory, e tutto arriva da lì.

Nel libro originale ogni factory è una classe. In TypeScript un oggetto di funzioni, come sopra, fa lo stesso lavoro.

## Errori comuni

- **Usarla per un solo prodotto.** Se la famiglia ha un solo membro, basta una normale [Factory](../factory/).
- **Sottovalutare il costo di un nuovo prodotto.** Aggiungere `createMenu()` all'interfaccia significa implementarlo in **ogni** factory. Il pattern rende facili le nuove famiglie e costosi i nuovi prodotti.
- **Creare la factory ovunque.** Sceglila una volta (all'avvio, dalla configurazione) e passala. Altrimenti la scelta torna a essere sparsa.

## Esercizio

Il tuo codice salva i dati tramite una famiglia di due oggetti:

```ts
interface KeyValueStore {
  set(key: string, value: string): void;
  get(key: string): string | undefined;
}

interface Logger {
  log(message: string): void;
}

interface StorageFactory {
  createStore(): KeyValueStore;
  createLogger(): Logger;
}

function saveUser(factory: StorageFactory, name: string): string | undefined {
  const store = factory.createStore();
  const logger = factory.createLogger();
  store.set('user', name);
  logger.log(`saved ${name}`);
  return store.get('user');
}
```

Scrivi `testStorage`, una factory per i test: lo store tiene i dati in una `Map`, e il logger raccoglie i messaggi in un array invece di stamparli.

<details>
<summary>Soluzione</summary>

```ts
const logged: string[] = [];

const testStorage: StorageFactory = {
  createStore: () => {
    const data = new Map<string, string>();
    return {
      set: (key, value) => {
        data.set(key, value);
      },
      get: (key) => data.get(key),
    };
  },
  createLogger: () => ({
    log: (message) => {
      logged.push(message);
    },
  }),
};

console.log(saveUser(testStorage, 'Ada'), logged); // Ada [ 'saved Ada' ]
```

In produzione passeresti una factory con un database vero e un logger vero: `saveUser` non cambia.

</details>

## Approfondimenti

- [Factory](../factory/)
- [Bridge](../../structural/bridge/)
- [Refactoring Guru: Abstract Factory](https://refactoring.guru/design-patterns/abstract-factory)
