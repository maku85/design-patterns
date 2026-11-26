---
title: Dependency Injection
description: Dare agli oggetti quello che serve loro da fuori, invece di lasciarglielo creare.
sidebar:
  order: 1
---

## Cosa e perché

Una classe che invia email di benvenuto ha bisogno di un mailer. Se il mailer lo crea da sola (`new SmtpMailer(...)`), resta legata a quel mailer per sempre: i test inviano email vere, e cambiare fornitore significa modificare la classe.

La Dependency Injection (DI) ribalta le cose: la classe **dichiara** di cosa ha bisogno (di solito come parametri del costruttore) e qualcun altro glielo **fornisce**. La classe dipende da interfacce; la scelta dell'implementazione reale si fa in un solo punto, all'avvio.

È il pattern più usato nei progetti TypeScript reali. Framework come NestJS e Angular sono costruiti attorno a lui.

## Il problema

```ts
class SignupService {
  private mailer = new SmtpMailer('smtp.example.com'); // hard-wired: tests will send real emails
  private users = new PostgresUsers(process.env.DATABASE_URL); // and need a real database
}
```

## Esempio minimo

```ts
interface Mailer {
  send(to: string, subject: string): void;
}

interface UserStore {
  exists(email: string): boolean;
  add(email: string): void;
}

class SignupService {
  private users: UserStore;
  private mailer: Mailer;

  constructor(users: UserStore, mailer: Mailer) {
    this.users = users;
    this.mailer = mailer;
  }

  signup(email: string): string {
    if (this.users.exists(email)) return 'already registered';
    this.users.add(email);
    this.mailer.send(email, 'Welcome!');
    return 'ok';
  }
}

// Composition root: the one place where real implementations are chosen and wired together.
const consoleMailer: Mailer = {
  send: (to, subject) => console.log(`Mail to ${to}: ${subject}`),
};

function memoryUsers(): UserStore {
  const emails = new Set<string>();
  return {
    exists: (email) => emails.has(email),
    add: (email) => {
      emails.add(email);
    },
  };
}

const service = new SignupService(memoryUsers(), consoleMailer);
console.log(service.signup('ada@example.com')); // Mail to ada@example.com: Welcome!, then ok
console.log(service.signup('ada@example.com')); // already registered
```

`SignupService` non sa se le email passano da SMTP, da un'API o dalla console. Decide la **composition root** (il codice di avvio), ed è l'unico punto che cambia quando cambi implementazione.

Non serve una libreria per farlo. I container DI (tsyringe, InversifyJS, quello integrato in NestJS) automatizzano solo i collegamenti quando le classi sono tante.

## Errori comuni

- **Service locator.** Passare in giro un container globale e chiamare `container.get('mailer')` dentro la classe nasconde di nuovo le dipendenze, come un [Singleton](../../creational/singleton/).
- **Troppi parametri nel costruttore.** Otto dipendenze non sono un problema di DI: la classe fa troppe cose. Dividila.
- **Iniettare tutto.** Una funzione pura come `formatDate` non va iniettata: importala. Inietta ciò che ha effetti collaterali o che vuoi poter sostituire (I/O, ora corrente, numeri casuali, servizi esterni).
- **Un container dal primo giorno.** Comincia con semplici costruttori. Aggiungi un container quando il codice dei collegamenti diventa il problema.

## Esercizio

Scrivi un `Mailer` finto per i test che registra i destinatari in un array invece di inviare qualcosa. Usalo per verificare che registrare due volte lo stesso indirizzo invii **una** email di benvenuto, non due.

<details>
<summary>Soluzione</summary>

```ts
const sent: string[] = [];
const fakeMailer: Mailer = {
  send: (to) => {
    sent.push(to);
  },
};

const testService = new SignupService(memoryUsers(), fakeMailer);
testService.signup('grace@example.com');
testService.signup('grace@example.com');

console.log(sent); // [ 'grace@example.com' ]: one welcome email, not two
```

Nessuna email vera, nessun database, nessuna libreria di mocking: solo oggetti che implementano le stesse interfacce.

</details>

## Approfondimenti

- [Singleton](../../creational/singleton/)
- [Repository](../repository/)
- [Abstract Factory](../../creational/abstract-factory/)
