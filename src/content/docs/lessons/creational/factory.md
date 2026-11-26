---
title: Factory
description: Create objects without the calling code knowing which concrete class it gets.
sidebar:
  order: 1
---

## What and why

Your code needs "something that sends notifications", but which one (email, SMS) depends on configuration or user preferences. If every caller writes `new EmailNotifier()` or `new SmsNotifier()` with its own `if`, the choice is scattered all over the codebase.

A Factory puts the choice in one place: callers ask for an object by describing what they need, and get back an interface, not a concrete class.

## The problem

```ts
// repeated in every place that sends a notification
const notifier = user.prefersSms ? new SmsNotifier() : new EmailNotifier();
```

Add a third channel and you have to find and update every one of these lines.

## Minimal example

```ts
interface Notifier {
  send(to: string, message: string): string;
}

class EmailNotifier implements Notifier {
  send(to: string, message: string) {
    return `Email to ${to}: ${message}`;
  }
}

class SmsNotifier implements Notifier {
  send(to: string, message: string) {
    return `SMS to ${to}: ${message}`;
  }
}

type Channel = 'email' | 'sms';

function createNotifier(channel: Channel): Notifier {
  switch (channel) {
    case 'email':
      return new EmailNotifier();
    case 'sms':
      return new SmsNotifier();
  }
}

const notifier = createNotifier('sms');
console.log(notifier.send('+1 555 0100', 'Your code is 1234')); // SMS to +1 555 0100: Your code is 1234
```

The caller only knows `Notifier` and `Channel`. Which class is behind it is the factory's business.

In TypeScript a factory is usually a plain function. The "Factory Method" of the original book (a method that subclasses override to choose what to create) is useful in class hierarchies, but you will need it far less often.

## Common mistakes

- **A factory for a single class.** If there is only one implementation and no choice to make, `new EmailNotifier()` is clearer.
- **Returning the concrete type.** `function createNotifier(): EmailNotifier` defeats the purpose: callers start depending on email-specific methods.
- **`string` instead of a union.** With `channel: string`, a typo like `'smss'` is only caught at runtime. With `'email' | 'sms'` TypeScript catches it, and warns you when a `switch` forgets a case.

## Exercise

Add a `PushNotifier` that returns `Push to <to>: <message>`. Then write `notifierFor(channel)`, which uses a **registry object** (channel name → function that creates the notifier) instead of a `switch`, so that adding a channel means adding one line.

<details>
<summary>Solution</summary>

```ts
class PushNotifier implements Notifier {
  send(to: string, message: string) {
    return `Push to ${to}: ${message}`;
  }
}

const registry = {
  email: () => new EmailNotifier(),
  sms: () => new SmsNotifier(),
  push: () => new PushNotifier(),
} satisfies Record<string, () => Notifier>;

type AnyChannel = keyof typeof registry; // 'email' | 'sms' | 'push', derived from the registry

function notifierFor(channel: AnyChannel): Notifier {
  return registry[channel]();
}

console.log(notifierFor('push').send('device-42', 'Build finished')); // Push to device-42: Build finished
```

`satisfies` checks that every entry creates a `Notifier` without losing the exact keys, so `AnyChannel` updates by itself when you add a line.

</details>

## Further reading

- [Builder](../builder/)
- [Strategy](../../behavioral/strategy/): similar shape, but Strategy chooses *behavior*, Factory chooses *which object to create*
- [Refactoring Guru: Factory Method](https://refactoring.guru/design-patterns/factory-method)
