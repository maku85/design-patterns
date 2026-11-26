---
title: Repository
description: Hide where and how data is stored behind an interface that looks like a collection.
sidebar:
  order: 2
---

## What and why

Business code wants to say "find the active users" or "save this user". It should not care whether the data lives in PostgreSQL, MongoDB, a file or memory, and it should not be full of SQL strings.

A Repository is an interface shaped like a collection of domain objects (`findById`, `findActive`, `save`). The business code talks to the interface; one implementation per storage translates the calls into queries.

## Minimal example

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

The methods are `async` even in memory, because real databases are. That way the in-memory version can replace the real one in tests without changing anything else (see [Dependency Injection](../dependency-injection/)).

## Common mistakes

- **Leaking the query language.** `findWhere(sql: string)` puts SQL back into the business code. Name methods after what the business needs: `findActive()`, `findByEmail()`.
- **Returning database rows.** The repository should return domain types (`User`), not ORM entities or raw rows with database column names.
- **One generic repository for everything.** `Repository<T>` with `findAll()` and `update()` for every table adds a layer without adding meaning. Write the methods each use case needs.
- **Hidden performance problems.** Calling `findById` in a loop for 1,000 ids makes 1,000 queries. Add a method that loads them in one go (`findByIds`).
- **Wrapping an ORM for no reason.** Prisma or TypeORM already give you something repository-like. Add your own layer when you need to switch storage or test without a database, not by default.

## Exercise

Write a `SqlUserRepository` that receives a `query(sql, params)` function (the kind database libraries give you) and implements `UserRepository`. Use **parameters** (`$1`, `$2`...), never string concatenation. Test it with a fake `query` that logs the first word of the SQL and the parameters, and check that `deactivate` works with it unchanged.

<details>
<summary>Solution</summary>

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

`deactivate` did not change: it worked with memory, and it works with SQL. `toUser` is where database values (like `active: 1`) become domain values.

</details>

## Further reading

- [Dependency Injection](../dependency-injection/)
- [Adapter](../../structural/adapter/): each repository implementation is an adapter for one storage
- [Martin Fowler: Repository](https://martinfowler.com/eaaCatalog/repository.html)
