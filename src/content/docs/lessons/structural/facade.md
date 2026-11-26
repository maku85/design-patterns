---
title: Facade
description: One simple entry point in front of a group of classes that must be used together.
sidebar:
  order: 3
---

## What and why

Placing an order means: reserve the item, charge the customer, schedule the shipment, send a confirmation email. Four classes, called in the right order. If every place that places an order has to remember all of this, sooner or later someone forgets a step.

A Facade is a class with a simple method (`placeOrder`) that coordinates the subsystems for you. The subsystems still exist and can be used directly by whoever needs more control; the facade is just the easy door.

## Minimal example

The subsystems, each with its own job:

```ts
type Order = { sku: string; email: string; address: string; amount: number };

class Inventory {
  reserve(sku: string) {
    console.log(`Reserved ${sku}`);
  }
}

class Payments {
  charge(email: string, amount: number): string {
    console.log(`Charged ${amount} to ${email}`);
    return 'PAY-1';
  }

  refund(paymentId: string) {
    console.log(`Refunded ${paymentId}`);
  }
}

class Shipping {
  schedule(sku: string, address: string) {
    if (!address) throw new Error('Missing address');
    console.log(`Shipping ${sku} to ${address}`);
  }
}

class Mailer {
  send(email: string, text: string) {
    console.log(`Mail to ${email}: ${text}`);
  }
}
```

The facade:

```ts
class OrderFacade {
  private inventory = new Inventory();
  private payments = new Payments();
  private shipping = new Shipping();
  private mailer = new Mailer();

  placeOrder(order: Order): string {
    this.inventory.reserve(order.sku);
    const paymentId = this.payments.charge(order.email, order.amount);
    this.shipping.schedule(order.sku, order.address);
    this.mailer.send(order.email, `Order confirmed (${paymentId})`);
    return paymentId;
  }
}

const shop = new OrderFacade();
shop.placeOrder({ sku: 'BOOK-1', email: 'ada@example.com', address: '1 Main St', amount: 25 });
```

The code that places orders now has one line to write, and the order of the steps lives in one place.

## Common mistakes

- **A facade that does everything.** If `OrderFacade` grows to 40 methods, it has become a "god object". Several small facades, one per use case, are better.
- **Logic that belongs to a subsystem.** Computing shipping costs is the job of `Shipping`, not of the facade. The facade coordinates; it does not do the work.
- **Creating the subsystems inside.** `new Payments()` inside the facade means a test cannot replace it with a fake. In real code, pass the subsystems to the constructor.
- **Hiding errors.** The facade should not swallow exceptions from the subsystems. It should handle the ones it can, and let the others through.

## Exercise

There is a bug: if `Shipping.schedule` throws (for example, an empty address), the customer has already been charged. `Payments` already has a `refund` method.

Change `placeOrder` so that, when shipping fails, the payment is refunded and the error is rethrown.

<details>
<summary>Solution</summary>

```ts nocheck
placeOrder(order: Order): string {
  this.inventory.reserve(order.sku);
  const paymentId = this.payments.charge(order.email, order.amount);
  try {
    this.shipping.schedule(order.sku, order.address);
  } catch (error) {
    this.payments.refund(paymentId);
    throw error;
  }
  this.mailer.send(order.email, `Order confirmed (${paymentId})`);
  return paymentId;
}
```

With an empty address it now prints `Charged…`, `Refunded PAY-1` and then throws `Missing address`. In a real shop you would also release the reserved item: the facade is the right place for that, because it is the only one that knows the whole sequence.

</details>

## Further reading

- [Adapter](../adapter/)
- [Command](../../behavioral/command/)
- [Refactoring Guru: Facade](https://refactoring.guru/design-patterns/facade)
