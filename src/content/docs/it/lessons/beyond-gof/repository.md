---
title: Repository
description: Nascondere dove e come sono salvati i dati dietro un'interfaccia che sembra una collezione.
sidebar:
  order: 2
---

## Cosa e perché

Il codice di business vuole dire "trova gli utenti attivi" o "salva questo utente". Non dovrebbe importargli se i dati stanno in PostgreSQL, in MongoDB, in un file o in memoria, e non dovrebbe essere pieno di stringhe SQL.

Un Repository è un'interfaccia fatta come una collezione di oggetti del dominio (`findById`, `findActive`, `save`). Il codice di business parla con l'interfaccia; un'implementazione per ogni tipo di archivio traduce le chiamate in query.

## Esempio minimo

```ts
type User = { id: string; email: string; active: boolean };

interface UserRepository {
  findById(id: string): Promise<User | undefined>;
  findActive(): Promise<User[]>;
  save(user: User): Promise<void>;
}

class InMemoryUserRepository implements UserRepository {
  private users = new Map<string, User>();

  async findById(id: string) {
    return this.users.get(id);
  }

  async findActive() {
    return [...this.users.values()].filter((user) => user.active);
  }

  async save(user: User) {
    this.users.set(user.id, { ...user });
  }
}

// Business logic: it only knows the interface.
async function deactivate(repo: UserRepository, id: string): Promise<boolean> {
  const user = await repo.findById(id);
  if (!user) return false;
  await repo.save({ ...user, active: false });
  return true;
}

async function main() {
  const repo = new InMemoryUserRepository();
  await repo.save({ id: '1', email: 'ada@example.com', active: true });
  await repo.save({ id: '2', email: 'alan@example.com', active: true });
  await deactivate(repo, '1');
  console.log((await repo.findActive()).map((user) => user.email)); // [ 'alan@example.com' ]
}

main();
```

I metodi sono `async` anche in memoria, perché i database veri lo sono. Così la versione in memoria può sostituire quella vera nei test senza cambiare nient'altro (vedi [Dependency Injection](../dependency-injection/)).

## Errori comuni

- **Far trapelare il linguaggio delle query.** `findWhere(sql: string)` riporta l'SQL nel codice di business. Dai ai metodi il nome di quello che serve al business: `findActive()`, `findByEmail()`.
- **Restituire le righe del database.** Il repository deve restituire tipi del dominio (`User`), non entità dell'ORM o righe grezze con i nomi delle colonne.
- **Un repository generico per tutto.** `Repository<T>` con `findAll()` e `update()` per ogni tabella aggiunge uno strato senza aggiungere significato. Scrivi i metodi che servono a ogni caso d'uso.
- **Problemi di prestazioni nascosti.** Chiamare `findById` in un ciclo per 1.000 id fa 1.000 query. Aggiungi un metodo che li carica in un colpo solo (`findByIds`).
- **Avvolgere un ORM senza motivo.** Prisma o TypeORM ti danno già qualcosa di simile a un repository. Aggiungi un tuo strato quando ti serve cambiare archivio o testare senza database, non per abitudine.

## Esercizio

Scrivi un `SqlUserRepository` che riceve una funzione `query(sql, params)` (del tipo che ti danno le librerie per database) e implementa `UserRepository`. Usa i **parametri** (`$1`, `$2`...), mai la concatenazione di stringhe. Provalo con una `query` finta che registra la prima parola dell'SQL e i parametri, e verifica che `deactivate` funzioni con lui senza modifiche.

<details>
<summary>Soluzione</summary>

```ts
type Query = (sql: string, params: unknown[]) => Promise<Record<string, unknown>[]>;

function toUser(row: Record<string, unknown>): User {
  return { id: String(row.id), email: String(row.email), active: Boolean(row.active) };
}

class SqlUserRepository implements UserRepository {
  private query: Query;

  constructor(query: Query) {
    this.query = query;
  }

  async findById(id: string) {
    const rows = await this.query('SELECT id, email, active FROM users WHERE id = $1', [id]);
    return rows[0] ? toUser(rows[0]) : undefined;
  }

  async findActive() {
    const rows = await this.query('SELECT id, email, active FROM users WHERE active = true', []);
    return rows.map(toUser);
  }

  async save(user: User) {
    await this.query(
      'INSERT INTO users (id, email, active) VALUES ($1, $2, $3) ON CONFLICT (id) DO UPDATE SET email = $2, active = $3',
      [user.id, user.email, user.active],
    );
  }
}

const fakeQuery: Query = async (sql, params) => {
  console.log(sql.split(' ')[0], params);
  return [{ id: '7', email: 'grace@example.com', active: 1 }];
};

deactivate(new SqlUserRepository(fakeQuery), '7');
// SELECT [ '7' ]
// INSERT [ '7', 'grace@example.com', false ]
```

`deactivate` non è cambiata: funzionava con la memoria e funziona con l'SQL. `toUser` è il punto in cui i valori del database (come `active: 1`) diventano valori del dominio.

</details>

## Approfondimenti

- [Dependency Injection](../dependency-injection/)
- [Adapter](../../structural/adapter/): ogni implementazione del repository è un adapter per un archivio
- [Martin Fowler: Repository (in inglese)](https://martinfowler.com/eaaCatalog/repository.html)
