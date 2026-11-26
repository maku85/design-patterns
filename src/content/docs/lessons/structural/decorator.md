---
title: Decorator
description: Add behavior around an object or function without changing it, and stack it like layers.
sidebar:
  order: 2
---

## What and why

You have a function that works, and you want to add something around it: log the calls, cache the results, retry on failure. You do not want to edit the function itself (it may not be yours, or you want the extra behavior only in some places).

A Decorator wraps the original with **the same interface** and adds behavior before or after the call. Because the result has the same shape as the original, you can wrap it again: decorators stack.

## Minimal example

In TypeScript the simplest decorator is a function that takes a function and returns a new one:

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

Order matters: `withCache` is the outer layer, so a cached call never reaches `withLogging`. Swap them and every call is logged, cached or not.

The same idea works with objects: a class that implements the same interface, holds the original object, and forwards calls to it, adding something along the way.

:::note
TypeScript also has a `@decorator` syntax for classes and methods. It applies the same idea at the language level, and frameworks like Angular and NestJS use it a lot. You do not need it to use the pattern.
:::

## Common mistakes

- **Wrong order.** Logging outside a cache logs everything; logging inside logs only real calls. Decide which one you want.
- **Fragile cache keys.** `JSON.stringify` gives different keys for `{ a: 1, b: 2 }` and `{ b: 2, a: 1 }`, and cannot handle functions. Fine for numbers and strings, not for everything.
- **Changing the signature.** If the decorated function takes different parameters, it is no longer a drop-in replacement: it is an [Adapter](../adapter/).
- **Too many layers.** Five wrappers make stack traces hard to read. Group behaviors that always go together.

## Exercise

Write `withRetry(fn, attempts)` for **async** functions: it calls `fn`, and if the promise rejects it tries again, up to `attempts` times, logging `Attempt N failed` each time. If all attempts fail, it rejects with the last error.

Test it with a function that fails the first two times and succeeds the third.

<details>
<summary>Solution</summary>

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

The `await` inside `try` matters: without it the rejected promise would be returned as is, and `catch` would never see the error.

</details>

## Further reading

- [Adapter](../adapter/)
- [Facade](../facade/)
- [Refactoring Guru: Decorator](https://refactoring.guru/design-patterns/decorator)
