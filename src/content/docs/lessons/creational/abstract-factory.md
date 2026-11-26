---
title: Abstract Factory
description: Create families of related objects that must be used together.
sidebar:
  order: 5
---

## What and why

Sometimes objects come in **families** that must match: the buttons and dialogs of the same UI theme, the database and cache of the same environment (real ones in production, in-memory ones in tests). Mixing them (a dark button in a light dialog, a real database with a fake cache) is a bug.

An Abstract Factory is an object with one creation method per product of the family. You pick a factory once, and everything it creates belongs together.

The difference from [Factory](../factory/): a Factory creates **one** kind of object; an Abstract Factory creates **several kinds** that must match.

## Minimal example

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

`confirmScreen` cannot mix the two styles even by mistake: it only has one factory, and everything comes from there.

In the original book each factory is a class. In TypeScript an object of functions, as above, does the same job.

## Common mistakes

- **Using it for a single product.** If the family has only one member, a plain [Factory](../factory/) is enough.
- **Underestimating the cost of a new product.** Adding `createMenu()` to the interface means implementing it in **every** factory. The pattern makes new families easy and new products expensive.
- **Creating the factory everywhere.** Choose it once (at startup, from configuration) and pass it around. Otherwise the choice is scattered again.

## Exercise

Your code saves data through a family of two objects:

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

Write `testStorage`, a factory for tests: the store keeps data in a `Map`, and the logger collects messages in an array instead of printing them.

<details>
<summary>Solution</summary>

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

In production you would pass a factory with a real database and a real logger: `saveUser` does not change.

</details>

## Further reading

- [Factory](../factory/)
- [Bridge](../../structural/bridge/)
- [Refactoring Guru: Abstract Factory](https://refactoring.guru/design-patterns/abstract-factory)
