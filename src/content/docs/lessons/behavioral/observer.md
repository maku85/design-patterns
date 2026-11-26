---
title: Observer
description: Notify several parts of the program when something changes, without coupling them.
sidebar:
  order: 2
---

## What and why

An object changes state (an order is paid, a value is updated) and several parts of the program must react: send an email, update the UI, write a log. If the object calls them directly, it has to know all of them.

With Observer the object only keeps a list of "observers" and notifies them. Whoever wants to react subscribes; whoever fires the event does not know who is listening.

## Minimal example

```ts
type Listener<T> = (data: T) => void;

class Emitter<T> {
  private listeners = new Set<Listener<T>>();

  subscribe(listener: Listener<T>): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener); // call it to unsubscribe
  }

  emit(data: T): void {
    for (const listener of this.listeners) listener(data);
  }
}

const orderPaid = new Emitter<{ id: number; total: number }>();

orderPaid.subscribe((o) => console.log(`Email: order ${o.id} confirmed`));
const unsubscribe = orderPaid.subscribe((o) => console.log(`Log: received $${o.total}`));

orderPaid.emit({ id: 1, total: 42 }); // prints email and log
unsubscribe();
orderPaid.emit({ id: 2, total: 10 }); // prints only the email
```

You already use it every day: `addEventListener` in the browser, `EventEmitter` in Node, React and Vue stores.

## Common mistakes

- **Forgetting to unsubscribe.** A listener that is never removed keeps in memory everything it uses (memory leak). That is why `subscribe` returns the function to undo it.
- **Relying on listener order.** If B only works after A, they are not independent observers: call them in sequence explicitly.
- **Cascading events.** A listener that emits another event, which emits another one... the flow becomes impossible to follow. Keep them short.
- **An error in one listener blocks the others.** In the example, if the first one throws, the second is never called. If that matters, wrap the call in a `try/catch`.

## Exercise

Write a `Counter` class with an `increment()` method and an `Emitter<number>` called `changed` that emits the new value. Subscribe a listener that prints "Milestone!" only when the value reaches 3.

<details>
<summary>Solution</summary>

```ts
class Counter {
  private value = 0;
  readonly changed = new Emitter<number>();

  increment(): void {
    this.value++;
    this.changed.emit(this.value);
  }
}

const c = new Counter();
c.changed.subscribe((v) => {
  if (v === 3) console.log('Milestone!');
});

c.increment();
c.increment();
c.increment(); // Milestone!
```

`changed` is `readonly`: others can subscribe, but cannot replace the emitter.

</details>

## Further reading

- [Strategy](../strategy/)
- [MDN: addEventListener](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)
- [Refactoring Guru: Observer](https://refactoring.guru/design-patterns/observer)
