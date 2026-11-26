---
title: Publish/Subscribe
description: Send messages on named topics through a broker, so senders and receivers never know each other.
sidebar:
  order: 4
---

## What and why

When an order is paid, shipping must prepare it, accounting must record it, and analytics must count it. With [Observer](../../behavioral/observer/), each of them subscribes to the order object directly, so they must know it exists.

Publish/Subscribe puts a **broker** (a message bus) in the middle. Publishers send messages on a **topic** (`order.paid`); subscribers listen to topics. Neither side knows the other: they only know the topic name and the shape of the message.

This is how Redis Pub/Sub, RabbitMQ, Kafka and cloud services like SNS work, across processes and machines. Here is the same idea inside one program.

| | Observer | Publish/Subscribe |
|---|---|---|
| Who knows whom | Subscribers know the subject | Nobody knows anybody, only topics |
| Delivery | Usually immediate (synchronous) | Usually later (asynchronous) |
| Scope | Inside one program | Often across services |

## Minimal example

```ts
type Topics = {
  'order.paid': { orderId: string; total: number };
  'user.signedUp': { email: string };
};

class MessageBus<M extends Record<string, unknown>> {
  // (message: never) => void accepts any handler; the public methods keep the types safe.
  private topics = new Map<keyof M, Set<(message: never) => void>>();

  subscribe<K extends keyof M>(topic: K, handler: (message: M[K]) => void): () => void {
    const handlers = this.topics.get(topic) ?? new Set();
    handlers.add(handler);
    this.topics.set(topic, handlers);
    return () => handlers.delete(handler);
  }

  publish<K extends keyof M>(topic: K, message: M[K]): number {
    const handlers = this.topics.get(topic);
    // deliver later, so the publisher never waits for (or breaks because of) a subscriber
    handlers?.forEach((handler) => queueMicrotask(() => handler(message as never)));
    return handlers?.size ?? 0;
  }
}

const bus = new MessageBus<Topics>();
bus.subscribe('order.paid', (m) => console.log(`Shipping: prepare order ${m.orderId}`));
bus.subscribe('order.paid', (m) => console.log(`Accounting: record ${m.total}`));
bus.subscribe('user.signedUp', (m) => console.log(`Mailer: welcome ${m.email}`));

const delivered = bus.publish('order.paid', { orderId: 'A-1', total: 42 });
console.log(`Published to ${delivered} subscribers`); // printed first: delivery is asynchronous
// Shipping: prepare order A-1
// Accounting: record 42
```

The `Topics` type makes topics safe: `bus.publish('order.payed', ...)` (typo) or a message with the wrong fields is a compile error.

## Common mistakes

- **Losing messages.** In this in-memory bus, a message published when nobody is subscribed, or while the process crashes, is gone. Real brokers can persist messages; choose one when messages matter.
- **Assuming exactly once, in order.** Many brokers deliver *at least once*, sometimes out of order. Handlers must cope with duplicates: processing the same message twice should do no harm.
- **Flows nobody can follow.** "Who reacts to `order.paid`?" has no answer in the code of the publisher. Keep a list of topics and their subscribers, and log messages.
- **Pub/Sub for a direct call.** If exactly one component must react, and right away, a function call is simpler and easier to debug.

## Exercise

Write a function `once(bus, topic, handler)` that subscribes `handler` so that it runs **only for the first message** on that topic, then unsubscribes by itself. Test it by publishing two `user.signedUp` messages in a row.

Careful: delivery is asynchronous.

<details>
<summary>Solution</summary>

```ts
function once<M extends Record<string, unknown>, K extends keyof M>(
  bus: MessageBus<M>,
  topic: K,
  handler: (message: M[K]) => void,
) {
  let done = false;
  const unsubscribe = bus.subscribe(topic, (message) => {
    if (done) return; // a second message may already be queued before we unsubscribe
    done = true;
    unsubscribe();
    handler(message);
  });
}

once(bus, 'user.signedUp', (m) => console.log(`First signup ever: ${m.email}`));
bus.publish('user.signedUp', { email: 'ada@example.com' });
bus.publish('user.signedUp', { email: 'alan@example.com' });
// Mailer: welcome ada@example.com
// First signup ever: ada@example.com
// Mailer: welcome alan@example.com
```

Without the `done` flag, both messages are queued before the first one is delivered, so the handler would run twice. That is the kind of bug asynchronous delivery brings, and why handlers must be ready for surprises.

</details>

## Further reading

- [Observer](../../behavioral/observer/)
- [Mediator](../../behavioral/mediator/)
- [Dependency Injection](../dependency-injection/)
