---
title: Bridge
description: Dividere qualcosa che varia in due direzioni in due gerarchie separate.
sidebar:
  order: 6
---

## Cosa e perché

Invii due tipi di avvisi (promemoria e allarmi urgenti) su due canali (email e SMS). Con una classe per ogni combinazione ottieni `EmailReminder`, `SmsReminder`, `EmailUrgent`, `SmsUrgent`. Aggiungi un canale e un tipo di avviso, e ti servono 9 classi; poi 16.

Bridge separa le due direzioni: una gerarchia per **cosa** invii (l'avviso), una per **come** viene consegnato (il canale). Ogni avviso tiene un riferimento a un canale: il "ponte" tra le due. 3 avvisi e 3 canali diventano 6 pezzi invece di 9 combinazioni.

## Esempio minimo

```ts
interface Channel {
  deliver(to: string, text: string): string;
}

const email: Channel = { deliver: (to, text) => `email to ${to}: ${text}` };
const sms: Channel = { deliver: (to, text) => `sms to ${to}: ${text.slice(0, 160)}` };

abstract class Notice {
  protected channel: Channel;

  constructor(channel: Channel) {
    this.channel = channel;
  }

  abstract send(to: string): string;
}

class Reminder extends Notice {
  private what: string;

  constructor(channel: Channel, what: string) {
    super(channel);
    this.what = what;
  }

  send(to: string) {
    return this.channel.deliver(to, `Reminder: ${this.what}`);
  }
}

class Urgent extends Notice {
  private problem: string;

  constructor(channel: Channel, problem: string) {
    super(channel);
    this.problem = problem;
  }

  send(to: string) {
    return this.channel.deliver(to, `URGENT: ${this.problem}!`);
  }
}

console.log(new Reminder(email, 'dentist at 10').send('ada@example.com')); // email to ada@example.com: Reminder: dentist at 10
console.log(new Urgent(sms, 'server down').send('+1 555 0100'));          // sms to +1 555 0100: URGENT: server down!
```

`Reminder` non sa come funziona un SMS, e `sms` non sa cos'è un promemoria. Ogni lato può crescere per conto suo.

## Errori comuni

- **Varia una sola direzione.** Se c'è un solo canale, un Bridge aggiunge uno strato per niente.
- **Confonderlo con Adapter.** Un [Adapter](../adapter/) sistema due interfacce che non combaciano, *dopo* che esistono. Un Bridge è una scelta di progetto che fai *prima*, per tenere indipendenti due parti.
- **Scegliere la divisione sbagliata.** Se ogni nuovo tipo di avviso richiede di cambiare anche i canali, i due lati non sono davvero indipendenti.

## Esercizio

Aggiungi un canale `slack` (`slack #<to>: <text>`) e un avviso `Digest` che riceve una lista di voci e invia `Today: voce1, voce2`. Verifica di non aver dovuto cambiare nessuna classe esistente.

<details>
<summary>Soluzione</summary>

```ts
const slack: Channel = { deliver: (to, text) => `slack #${to}: ${text}` };

class Digest extends Notice {
  private items: string[];

  constructor(channel: Channel, items: string[]) {
    super(channel);
    this.items = items;
  }

  send(to: string) {
    return this.channel.deliver(to, `Today: ${this.items.join(', ')}`);
  }
}

console.log(new Digest(slack, ['2 new orders', '1 review']).send('team')); // slack #team: Today: 2 new orders, 1 review
console.log(new Reminder(slack, 'standup').send('team'));                 // slack #team: Reminder: standup
```

Il nuovo canale funziona con i vecchi avvisi, e il nuovo avviso funziona con i vecchi canali.

</details>

## Approfondimenti

- [Adapter](../adapter/)
- [Strategy](../../behavioral/strategy/): il canale è, in pratica, una strategia di consegna
- [Refactoring Guru: Bridge](https://refactoring.guru/design-patterns/bridge)
