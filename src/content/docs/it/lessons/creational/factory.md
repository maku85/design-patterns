---
title: Factory
description: Creare oggetti senza che il codice chiamante sappia quale classe concreta riceve.
sidebar:
  order: 1
---

## Cosa e perché

Il tuo codice ha bisogno di "qualcosa che invia notifiche", ma quale (email, SMS) dipende dalla configurazione o dalle preferenze dell'utente. Se ogni chiamante scrive `new EmailNotifier()` o `new SmsNotifier()` con il suo `if`, la scelta è sparsa in tutto il codice.

Una Factory mette la scelta in un solo punto: chi chiama chiede un oggetto descrivendo cosa gli serve, e riceve un'interfaccia, non una classe concreta.

## Il problema

```ts
// repeated in every place that sends a notification
const notifier = user.prefersSms ? new SmsNotifier() : new EmailNotifier();
```

Aggiungi un terzo canale e devi trovare e aggiornare ognuna di queste righe.

## Esempio minimo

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

Chi chiama conosce solo `Notifier` e `Channel`. Quale classe c'è dietro è affare della factory.

In TypeScript una factory di solito è una semplice funzione. Il "Factory Method" del libro originale (un metodo che le sottoclassi ridefiniscono per scegliere cosa creare) è utile nelle gerarchie di classi, ma ti servirà molto meno spesso.

## Errori comuni

- **Una factory per una sola classe.** Se c'è una sola implementazione e nessuna scelta da fare, `new EmailNotifier()` è più chiaro.
- **Restituire il tipo concreto.** `function createNotifier(): EmailNotifier` vanifica lo scopo: chi chiama comincia a dipendere da metodi specifici dell'email.
- **`string` invece di una union.** Con `channel: string`, un errore di battitura come `'smss'` si scopre solo a runtime. Con `'email' | 'sms'` lo trova TypeScript, e ti avvisa quando uno `switch` dimentica un caso.

## Esercizio

Aggiungi un `PushNotifier` che restituisce `Push to <to>: <message>`. Poi scrivi `notifierFor(channel)`, che usa un **oggetto registro** (nome del canale → funzione che crea il notifier) invece di uno `switch`, così che aggiungere un canale significhi aggiungere una riga.

<details>
<summary>Soluzione</summary>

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

`satisfies` controlla che ogni voce crei un `Notifier` senza perdere le chiavi esatte, così `AnyChannel` si aggiorna da solo quando aggiungi una riga.

</details>

## Approfondimenti

- [Builder](../builder/)
- [Strategy](../../behavioral/strategy/): forma simile, ma Strategy sceglie un *comportamento*, Factory sceglie *quale oggetto creare*
- [Refactoring Guru: Factory Method](https://refactoring.guru/design-patterns/factory-method)
