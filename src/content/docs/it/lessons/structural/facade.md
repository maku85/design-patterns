---
title: Facade
description: Un unico punto d'ingresso semplice davanti a un gruppo di classi che vanno usate insieme.
sidebar:
  order: 3
---

## Cosa e perché

Fare un ordine significa: riservare l'articolo, addebitare il cliente, programmare la spedizione, inviare un'email di conferma. Quattro classi, chiamate nell'ordine giusto. Se ogni punto che fa un ordine deve ricordarsi tutto questo, prima o poi qualcuno salta un passo.

Una Facade è una classe con un metodo semplice (`placeOrder`) che coordina i sottosistemi al posto tuo. I sottosistemi esistono ancora e possono essere usati direttamente da chi ha bisogno di più controllo; la facade è solo la porta facile.

## Esempio minimo

I sottosistemi, ognuno con il suo compito:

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

La facade:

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

Il codice che fa gli ordini ora ha una riga da scrivere, e l'ordine dei passi sta in un solo punto.

## Errori comuni

- **Una facade che fa tutto.** Se `OrderFacade` arriva a 40 metodi, è diventata un "god object". Meglio più facade piccole, una per caso d'uso.
- **Logica che spetta a un sottosistema.** Calcolare i costi di spedizione è compito di `Shipping`, non della facade. La facade coordina; non fa il lavoro.
- **Creare i sottosistemi al suo interno.** `new Payments()` dentro la facade significa che un test non può sostituirlo con uno finto. Nel codice reale, passa i sottosistemi al costruttore.
- **Nascondere gli errori.** La facade non deve ingoiare le eccezioni dei sottosistemi. Deve gestire quelle che può, e lasciar passare le altre.

## Esercizio

C'è un bug: se `Shipping.schedule` lancia un errore (per esempio con un indirizzo vuoto), il cliente è già stato addebitato. `Payments` ha già un metodo `refund`.

Modifica `placeOrder` in modo che, quando la spedizione fallisce, il pagamento venga rimborsato e l'errore venga rilanciato.

<details>
<summary>Soluzione</summary>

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

Con un indirizzo vuoto ora stampa `Charged…`, `Refunded PAY-1` e poi lancia `Missing address`. In un negozio vero libereresti anche l'articolo riservato: la facade è il posto giusto per farlo, perché è l'unica che conosce l'intera sequenza.

</details>

## Approfondimenti

- [Adapter](../adapter/)
- [Command](../../behavioral/command/)
- [Refactoring Guru: Facade](https://refactoring.guru/design-patterns/facade)
