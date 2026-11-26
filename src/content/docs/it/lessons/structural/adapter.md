---
title: Adapter
description: Far funzionare con il tuo codice una classe con l'interfaccia sbagliata, senza cambiare nessuna delle due.
sidebar:
  order: 1
---

## Cosa e perché

Il tuo codice lavora con un'interfaccia che hai progettato tu. Poi ti serve una libreria, o un vecchio modulo, che fa la cosa giusta ma con una forma diversa: altri nomi di metodi, altre unità di misura, altri tipi restituiti. Non puoi cambiare la libreria, e non vuoi cambiare tutto il tuo codice.

Un Adapter si mette in mezzo: implementa la **tua** interfaccia e traduce ogni chiamata nel linguaggio dell'altra classe. Come un adattatore per le prese quando vai all'estero.

## Esempio minimo

Il tuo checkout lavora con importi in euro:

```ts
interface PaymentProvider {
  pay(amountEuros: number): string; // returns a payment reference
}

function checkout(provider: PaymentProvider, total: number): string {
  return `Paid, reference ${provider.pay(total)}`;
}
```

La libreria che devi usare lavora in centesimi e restituisce un oggetto:

```ts
class LegacyPayClient {
  makeTransaction(cents: number, currency: string) {
    return { ok: true, ref: `TX-${cents}-${currency}` };
  }
}
```

L'adapter traduce tra le due:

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

`checkout` non scopre mai che esistono i centesimi. Se un giorno cambi libreria, scrivi un nuovo adapter e `checkout` resta uguale.

## Errori comuni

- **Logica di business nell'adapter.** Un adapter traduce; non decide sconti o tentativi ripetuti. Altrimenti quella logica resta legata a una libreria.
- **Far trapelare i tipi della libreria.** Se `PaymentProvider.pay` restituisse l'oggetto `{ ok, ref }` della libreria, il tuo codice tornerebbe a dipendere dalla libreria.
- **Adattare codice tuo.** Se entrambi i lati sono codice tuo, spesso è più semplice cambiarne uno.
- **Dimenticare i dettagli.** Unità di misura (centesimi/euro, secondi/millisecondi), arrotondamenti e formati degli errori sono proprio dove gli adapter si rompono. Il `Math.round` qui sopra c'è perché `19.99 * 100` fa `1998.9999999999998`.

## Esercizio

Una libreria per sensori ti dà le temperature in Fahrenheit, ma la tua app vuole i gradi Celsius:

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

Scrivi un `SensorAdapter` che implementa `Thermometer` usando un `FahrenheitSensor`. Arrotonda il risultato a un decimale. (Formula: `(F - 32) * 5 / 9`.)

<details>
<summary>Soluzione</summary>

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

## Approfondimenti

- [Decorator](../decorator/): anche lui avvolge un oggetto, ma mantiene la stessa interfaccia e aggiunge comportamento
- [Facade](../facade/)
- [Refactoring Guru: Adapter](https://refactoring.guru/design-patterns/adapter)
