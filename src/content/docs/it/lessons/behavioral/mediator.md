---
title: Mediator
description: Far comunicare gli oggetti attraverso un coordinatore centrale invece che direttamente tra loro.
sidebar:
  order: 10
---

## Cosa e perché

In una chat, se ogni utente tenesse un riferimento a ogni altro utente, aggiungere una persona significherebbe aggiornare tutti. Con 10 utenti ci sono 45 collegamenti; con 100, quasi 5.000.

Con Mediator gli oggetti non parlano tra loro: parlano con un **mediatore**, che conosce tutti e decide chi riceve cosa. Ogni oggetto ha un solo collegamento, e le regole dell'interazione stanno in un solo punto.

## Esempio minimo

```ts
class Member {
  readonly name: string;
  readonly inbox: string[] = [];
  room?: ChatRoom;

  constructor(name: string) {
    this.name = name;
  }

  say(text: string, to?: string) {
    this.room?.send(this.name, text, to);
  }

  receive(from: string, text: string) {
    this.inbox.push(`${from}: ${text}`);
  }
}

class ChatRoom {
  private members = new Map<string, Member>();

  join(member: Member) {
    this.members.set(member.name, member);
    member.room = this;
  }

  send(from: string, text: string, to?: string) {
    for (const [name, member] of this.members) {
      if (name !== from && (to === undefined || to === name)) member.receive(from, text);
    }
  }
}

const room = new ChatRoom();
const ada = new Member('Ada');
const alan = new Member('Alan');
const grace = new Member('Grace');
[ada, alan, grace].forEach((member) => room.join(member));

ada.say('Hi everyone');
alan.say('Hi Ada', 'Ada'); // private message

console.log(ada.inbox);   // [ 'Alan: Hi Ada' ]
console.log(alan.inbox);  // [ 'Ada: Hi everyone' ]
console.log(grace.inbox); // [ 'Ada: Hi everyone' ]
```

`Member` non sa niente degli altri membri. Messaggi privati, silenziamento, moderazione: tutto si può aggiungere a `ChatRoom` senza toccare `Member`.

**Mediator o [Observer](../observer/)?** Observer trasmette un evento a chi si è iscritto, senza sapere chi sia. Un Mediator conosce i partecipanti e contiene le *regole* di come interagiscono.

## Errori comuni

- **Un mediatore che sa troppo.** Tutta la logica si sposta nel mediatore, che diventa un "god object". Lascia nei partecipanti quello che riguarda solo loro.
- **Partecipanti che lo aggirano.** Se alcuni oggetti continuano a parlarsi direttamente, hai due canali di comunicazione e il vantaggio è perso.
- **Usarlo per due oggetti.** Se interagiscono solo due oggetti, una chiamata diretta è più chiara.

## Esercizio

Un form ha due campi, `country` e `vatNumber`. Regola: quando il paese non è nell'UE, il campo della partita IVA viene svuotato e disabilitato. Scrivi un `FormMediator` che possiede entrambi i campi e applica la regola, così i campi non devono conoscersi tra loro. Usa `IT`, `FR`, `DE` ed `ES` come paesi UE.

<details>
<summary>Soluzione</summary>

```ts
type Field = { value: string; disabled: boolean };

class FormMediator {
  readonly country: Field = { value: '', disabled: false };
  readonly vatNumber: Field = { value: '', disabled: false };
  private euCountries = new Set(['IT', 'FR', 'DE', 'ES']);

  changed(field: 'country' | 'vatNumber', value: string) {
    this[field].value = value;
    if (field === 'country') {
      const inEu = this.euCountries.has(value);
      this.vatNumber.disabled = !inEu;
      if (!inEu) this.vatNumber.value = '';
    }
  }
}

const form = new FormMediator();
form.changed('country', 'IT');
form.changed('vatNumber', 'IT12345678901');
form.changed('country', 'US');

console.log(form.vatNumber); // { value: '', disabled: true }
```

In un framework per interfacce grafiche, spesso è un componente padre che coordina i suoi componenti figli.

</details>

## Approfondimenti

- [Observer](../observer/)
- [Facade](../../structural/facade/): anche lei sta in mezzo, ma semplifica l'accesso invece di coordinare oggetti alla pari
- [Refactoring Guru: Mediator](https://refactoring.guru/design-patterns/mediator)
