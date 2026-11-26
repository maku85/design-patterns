---
title: Publish/Subscribe
description: Inviare messaggi su argomenti con un nome attraverso un broker, così mittenti e destinatari non si conoscono mai.
sidebar:
  order: 4
---

## Cosa e perché

Quando un ordine viene pagato, la spedizione deve prepararlo, la contabilità deve registrarlo e le statistiche devono contarlo. Con [Observer](../../behavioral/observer/), ognuno di loro si iscrive direttamente all'oggetto ordine, quindi deve sapere che esiste.

Publish/Subscribe mette in mezzo un **broker** (un bus di messaggi). Chi pubblica invia messaggi su un **topic** (`order.paid`); chi si iscrive ascolta i topic. Nessuno dei due lati conosce l'altro: conoscono solo il nome del topic e la forma del messaggio.

È così che funzionano Redis Pub/Sub, RabbitMQ, Kafka e servizi cloud come SNS, tra processi e macchine diverse. Qui vediamo la stessa idea dentro un solo programma.

| | Observer | Publish/Subscribe |
|---|---|---|
| Chi conosce chi | Gli iscritti conoscono il soggetto | Nessuno conosce nessuno, solo i topic |
| Consegna | Di solito immediata (sincrona) | Di solito successiva (asincrona) |
| Ambito | Dentro un programma | Spesso tra servizi diversi |

## Esempio minimo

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

Il tipo `Topics` rende sicuri i topic: `bus.publish('order.payed', ...)` (errore di battitura) o un messaggio con i campi sbagliati sono errori di compilazione.

## Errori comuni

- **Perdere messaggi.** In questo bus in memoria, un messaggio pubblicato quando nessuno è iscritto, o mentre il processo si blocca, è perso. I broker veri possono salvare i messaggi; scegline uno quando i messaggi contano.
- **Dare per scontato "esattamente una volta, in ordine".** Molti broker consegnano *almeno una volta*, a volte fuori ordine. Gli handler devono sopportare i duplicati: elaborare lo stesso messaggio due volte non deve fare danni.
- **Flussi che nessuno riesce a seguire.** "Chi reagisce a `order.paid`?" non ha risposta nel codice di chi pubblica. Tieni un elenco dei topic e dei loro iscritti, e registra i messaggi nei log.
- **Pub/Sub al posto di una chiamata diretta.** Se deve reagire esattamente un componente, e subito, una chiamata di funzione è più semplice e più facile da debuggare.

## Esercizio

Scrivi una funzione `once(bus, topic, handler)` che iscrive `handler` in modo che venga eseguito **solo per il primo messaggio** su quel topic, e poi si disiscriva da solo. Provala pubblicando due messaggi `user.signedUp` uno dopo l'altro.

Attenzione: la consegna è asincrona.

<details>
<summary>Soluzione</summary>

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

Senza il flag `done`, entrambi i messaggi finiscono in coda prima che il primo venga consegnato, quindi l'handler verrebbe eseguito due volte. È il tipo di bug che porta la consegna asincrona, ed è il motivo per cui gli handler devono essere pronti alle sorprese.

</details>

## Approfondimenti

- [Observer](../../behavioral/observer/)
- [Mediator](../../behavioral/mediator/)
- [Dependency Injection](../dependency-injection/)
