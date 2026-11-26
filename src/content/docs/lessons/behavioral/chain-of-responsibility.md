---
title: Chain of Responsibility
description: Pass a request through a chain of handlers, each of which can handle it or pass it on.
sidebar:
  order: 6
---

## What and why

A request arrives and several things must happen, in order: log it, check the user is logged in, check they are not sending too many requests, and finally handle it. Each step can stop the request ("401 Unauthorized") or let it through.

Chain of Responsibility puts each step in a separate handler and links them in a chain. Each handler decides: handle the request and stop, or pass it to the next one.

If you have used Express or Koa, you already know it: **middleware** is this pattern.

## Minimal example

```ts
type Req = { path: string; user?: string };
type Handler = (req: Req, next: () => string) => string;

function chain(handlers: Handler[], final: (req: Req) => string) {
  return (req: Req): string => {
    const run = (index: number): string =>
      index < handlers.length ? handlers[index](req, () => run(index + 1)) : final(req);
    return run(0);
  };
}

const logger: Handler = (req, next) => {
  console.log(`→ ${req.path}`);
  return next();
};

const auth: Handler = (req, next) => (req.user ? next() : '401 Unauthorized');

const handle = chain([logger, auth], (req) => `200 Hello, ${req.user}`);

console.log(handle({ path: '/profile', user: 'ada' })); // → /profile, then 200 Hello, ada
console.log(handle({ path: '/profile' }));              // → /profile, then 401 Unauthorized
```

Each handler knows only `next`, not who comes after it. You can add, remove or reorder handlers without touching the others.

## Common mistakes

- **The wrong order.** `logger` before `auth` logs every request; after, it logs only the authorized ones. The order of the array *is* the behavior.
- **Forgetting to call `next`.** The request stops there without a response. In Express, the client waits until it times out.
- **Calling `next` twice.** The rest of the chain runs twice: double writes, double responses.
- **No end of the chain.** If no handler answers, there must be a final handler (here `final`) that does, even if only with a "404".

## Exercise

Write `rateLimit(max)`: a function that returns a `Handler` which lets each user through at most `max` times, and after that answers `429 Too Many Requests`. Users without a name count as `'anonymous'`.

<details>
<summary>Solution</summary>

```ts
function rateLimit(max: number): Handler {
  const counts = new Map<string, number>(); // shortcut: in memory, reset on restart
  return (req, next) => {
    const key = req.user ?? 'anonymous';
    const count = (counts.get(key) ?? 0) + 1;
    counts.set(key, count);
    return count > max ? '429 Too Many Requests' : next();
  };
}

const limited = chain([auth, rateLimit(2)], (req) => `200 Hello, ${req.user}`);

for (let i = 0; i < 3; i++) console.log(limited({ path: '/', user: 'bob' }));
// 200 Hello, bob
// 200 Hello, bob
// 429 Too Many Requests
```

`rateLimit` comes after `auth`: unauthorized requests are rejected before they count. A real rate limiter also resets the counts over time, and keeps them in a shared store (like Redis) when the app runs on several servers.

</details>

## Further reading

- [Decorator](../../structural/decorator/): wrapping functions in layers, a close relative
- [Command](../command/)
- [Refactoring Guru: Chain of Responsibility](https://refactoring.guru/design-patterns/chain-of-responsibility)
