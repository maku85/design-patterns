---
title: Singleton
description: Guarantee a single shared instance, and why it is often a bad idea.
sidebar:
  order: 3
---

## What and why

Some things should exist only once in a program: the configuration, a logger, a database connection pool. Singleton guarantees there is one instance and gives everyone access to it.

It is the best-known pattern and also the most criticized: you will learn how to write it and, more importantly, when not to.

## The classic version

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

## The TypeScript way

In TypeScript (and JavaScript) you rarely need that class. A module is evaluated **only once**, no matter how many files import it, so whatever it exports is already a single shared instance:

```ts
// config.ts
export const config = new Map<string, string>();

// any other file:
// import { config } from './config';
```

Same result, no class, no `getInstance()`.

## Common mistakes

- **Global state in disguise.** Any code can read and change a singleton, so a bug in one place shows up somewhere else.
- **Hard to test.** Tests share the same instance: what one test writes, the next one reads. You cannot swap it for a fake either.
- **Hidden dependencies.** A function that calls `AppConfig.getInstance()` inside does not say, in its signature, that it needs the configuration.
- **"Only one" is not always guaranteed.** With two copies of the same package in `node_modules`, or with hot reload, you can end up with two instances.

The fix for most of these: create the instance once, at startup, and **pass it** to whoever needs it (dependency injection). You still have one instance, but the dependency is visible and replaceable.

## Exercise

This function is hard to test because it reads the singleton directly:

```ts
function greetFromSingleton(): string {
  return `Hello, ${AppConfig.getInstance().values.get('name') ?? 'stranger'}!`;
}
```

Rewrite it as `greet(config)`, which receives the configuration as a parameter, and call it with two different configurations.

<details>
<summary>Solution</summary>

```ts
function greet(config: Map<string, string>): string {
  return `Hello, ${config.get('name') ?? 'stranger'}!`;
}

console.log(greet(new Map([['name', 'Ada']]))); // Hello, Ada!
console.log(greet(new Map()));                  // Hello, stranger!
```

The app still passes the one real instance (`greet(AppConfig.getInstance().values)`), but a test can pass anything it wants.

</details>

## Further reading

- [Builder](../builder/)
- [Facade](../../structural/facade/)
- [Refactoring Guru: Singleton](https://refactoring.guru/design-patterns/singleton)
