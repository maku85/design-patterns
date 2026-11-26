---
title: Observer
description: Avvisare più parti del programma quando qualcosa cambia, senza legarle tra loro.
sidebar:
  order: 2
---

## Cosa e perché

Un oggetto cambia stato (un ordine viene pagato, un valore viene aggiornato) e più parti del programma devono reagire: inviare un'email, aggiornare l'interfaccia, scrivere un log. Se l'oggetto le chiama direttamente, deve conoscerle tutte.

Con Observer l'oggetto tiene solo una lista di "osservatori" e li avvisa. Chi vuole reagire si iscrive; chi lancia l'evento non sa chi sta ascoltando.

## Esempio minimo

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

Lo usi già ogni giorno: `addEventListener` nel browser, `EventEmitter` in Node, gli store di React e Vue.

## Errori comuni

- **Dimenticare di disiscriversi.** Un listener mai rimosso tiene in memoria tutto ciò che usa (memory leak). Per questo `subscribe` restituisce la funzione per annullare.
- **Contare sull'ordine dei listener.** Se B funziona solo dopo A, non sono osservatori indipendenti: chiamali in sequenza, esplicitamente.
- **Eventi a cascata.** Un listener che emette un altro evento, che ne emette un altro... il flusso diventa impossibile da seguire. Tienili brevi.
- **Un errore in un listener blocca gli altri.** Nell'esempio, se il primo lancia un'eccezione, il secondo non viene mai chiamato. Se conta, avvolgi la chiamata in un `try/catch`.

## Esercizio

Scrivi una classe `Counter` con un metodo `increment()` e un `Emitter<number>` chiamato `changed` che emette il nuovo valore. Iscrivi un listener che stampa "Milestone!" solo quando il valore arriva a 3.

<details>
<summary>Soluzione</summary>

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

`changed` è `readonly`: gli altri possono iscriversi, ma non sostituire l'emitter.

</details>

## Approfondimenti

- [Strategy](../strategy/)
- [MDN: addEventListener (in inglese)](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)
- [Refactoring Guru: Observer](https://refactoring.guru/design-patterns/observer)
