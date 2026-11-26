---
title: Adapter
description: Make a class with the wrong interface work with your code, without changing either.
sidebar:
  order: 1
---

## What and why

Your code works with an interface you designed. Then you need a library, or an old module, that does the right thing but with a different shape: other method names, other units, other return types. You cannot change the library, and you do not want to change all your code.

An Adapter sits in between: it implements **your** interface and translates every call into the language of the other class. Like a travel plug adapter.

## Minimal example

Your checkout works with amounts in euros:

```ts
interface PaymentProvider {
  pay(amountEuros: number): string; // returns a payment reference
}

function checkout(provider: PaymentProvider, total: number): string {
  return `Paid, reference ${provider.pay(total)}`;
}
```

The library you have to use works in cents and returns an object:

```ts
class LegacyPayClient {
  makeTransaction(cents: number, currency: string) {
    return { ok: true, ref: `TX-${cents}-${currency}` };
  }
}
```

The adapter translates between the two:

```ts
class LegacyPayAdapter implements PaymentProvider {
  private client: LegacyPayClient;

  constructor(client: LegacyPayClient) {
    this.client = client;
  }

  pay(amountEuros: number): string {
    const result = this.client.makeTransaction(Math.round(amountEuros * 100), 'EUR');
    if (!result.ok) throw new Error('Payment failed');
    return result.ref;
  }
}

console.log(checkout(new LegacyPayAdapter(new LegacyPayClient()), 19.99)); // Paid, reference TX-1999-EUR
```

`checkout` never learns that cents exist. If one day you switch library, you write a new adapter and `checkout` does not change.

## Common mistakes

- **Business logic in the adapter.** An adapter translates; it does not decide discounts or retries. Otherwise that logic is tied to one library.
- **Leaking the library's types.** If `PaymentProvider.pay` returned the library's `{ ok, ref }` object, your code would depend on the library again.
- **Adapting what you own.** If both sides are your code, often it is simpler to change one of them.
- **Forgetting the details.** Units (cents/euros, seconds/milliseconds), rounding and error formats are exactly where adapters break. `Math.round` above is there because `19.99 * 100` is `1998.9999999999998`.

## Exercise

A sensor library gives you temperatures in Fahrenheit, but your app wants Celsius:

```ts
class FahrenheitSensor {
  readF(): number {
    return 98.6;
  }
}

interface Thermometer {
  celsius(): number;
}
```

Write a `SensorAdapter` that implements `Thermometer` using a `FahrenheitSensor`. Round the result to one decimal place. (Formula: `(F - 32) * 5 / 9`.)

<details>
<summary>Solution</summary>

```ts
class SensorAdapter implements Thermometer {
  private sensor: FahrenheitSensor;

  constructor(sensor: FahrenheitSensor) {
    this.sensor = sensor;
  }

  celsius(): number {
    const c = ((this.sensor.readF() - 32) * 5) / 9;
    return Math.round(c * 10) / 10;
  }
}

console.log(new SensorAdapter(new FahrenheitSensor()).celsius()); // 37
```

</details>

## Further reading

- [Decorator](../decorator/): also wraps an object, but keeps the same interface and adds behavior
- [Facade](../facade/)
- [Refactoring Guru: Adapter](https://refactoring.guru/design-patterns/adapter)
