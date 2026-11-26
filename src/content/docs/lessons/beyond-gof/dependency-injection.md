---
title: Dependency Injection
description: Give objects what they need from outside, instead of letting them create it.
sidebar:
  order: 1
---

## What and why

A class that sends welcome emails needs a mailer. If it creates the mailer itself (`new SmtpMailer(...)`), it is tied to that mailer forever: tests send real emails, and switching provider means editing the class.

Dependency Injection (DI) flips it around: the class **declares** what it needs (usually as constructor parameters) and someone else **gives** it. The class depends on interfaces; the choice of the real implementation is made in one place, at startup.

It is the most used pattern in real TypeScript projects. Frameworks like NestJS and Angular are built around it.

## The problem

```ts
class SignupService {
  private mailer = new SmtpMailer('smtp.example.com'); // hard-wired: tests will send real emails
  private users = new PostgresUsers(process.env.DATABASE_URL); // and need a real database
}
```

## Minimal example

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

`SignupService` does not know whether emails go through SMTP, an API or the console. The **composition root** (the startup code) decides, and it is the only place that changes when you switch.

You do not need a library for this. DI containers (tsyringe, InversifyJS, the one built into NestJS) only automate the wiring when there are many classes.

## Common mistakes

- **Service locator.** Passing a global container around and calling `container.get('mailer')` inside the class hides the dependencies again, like a [Singleton](../../creational/singleton/).
- **Too many constructor parameters.** Eight dependencies are not a DI problem: the class is doing too much. Split it.
- **Injecting everything.** A pure function like `formatDate` does not need to be injected: import it. Inject what has side effects or what you want to replace (I/O, time, randomness, external services).
- **A container on day one.** Start with plain constructors. Add a container when the wiring code becomes the problem.

## Exercise

Write a fake `Mailer` for tests that records the recipients in an array instead of sending anything. Use it to check that signing up the same address twice sends **one** welcome email, not two.

<details>
<summary>Solution</summary>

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

No real email, no database, no mocking library: just objects that implement the same interfaces.

</details>

## Further reading

- [Singleton](../../creational/singleton/)
- [Repository](../repository/)
- [Abstract Factory](../../creational/abstract-factory/)
