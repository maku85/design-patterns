---
title: Result type
description: Restituire gli errori come valori, così il sistema dei tipi obbliga chi chiama a gestirli.
sidebar:
  order: 3
---

## Cosa e perché

`function parseAge(input: string): number` può lanciare un'eccezione. Niente nella sua firma lo dice, e niente obbliga chi la chiama a gestirla: lo scopri in produzione.

Un tipo **Result** rende il fallimento parte del valore restituito: la funzione restituisce o un successo con un valore, o un fallimento con un errore. TypeScript poi non ti lascia usare il valore finché non hai controllato quale dei due hai ricevuto.

L'idea viene da linguaggi come Rust e Haskell, ed è sempre più diffusa in TypeScript.

## Esempio minimo

```ts
type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

type AgeError = 'not a number' | 'out of range';

function parseAge(input: string): Result<number, AgeError> {
  const age = Number(input);
  if (input.trim() === '' || Number.isNaN(age)) return err('not a number');
  if (age < 0 || age > 150) return err('out of range');
  return ok(age);
}

for (const input of ['42', 'abc', '200']) {
  const result = parseAge(input);
  if (result.ok) console.log(`${input} → age ${result.value}`);
  else console.log(`${input} → error: ${result.error}`);
}
// 42 → age 42
// abc → error: not a number
// 200 → error: out of range
```

Prova a scrivere `result.value` prima dell'`if`: TypeScript dà errore, perché `value` esiste solo quando `ok` è `true`. E `AgeError` elenca esattamente quali errori possono capitare.

## Quando lanciare comunque un'eccezione

Result serve per i fallimenti **previsti**: input non valido, un record non trovato, un pagamento rifiutato. Per i **bug** e le situazioni davvero inattese (una configurazione mancante, uno stato impossibile), lanciare un'eccezione resta la scelta giusta: chi chiama non potrebbe fare niente di sensato.

## Errori comuni

- **Ignorare il risultato.** TypeScript non ti avvisa se chiami `parseAge(x)` e non guardi mai il risultato. Una regola del linter sì.
- **Lanciare eccezioni *e* restituire Result.** Una funzione che restituisce un Result ma può anche lanciare un'eccezione dà a chi chiama due strade di errore da gestire. Scegline una.
- **Errori come stringhe generiche.** `error: string` dice poco a chi chiama. Una union di letterali (`'not a number' | 'out of range'`) o di oggetti con un `kind` gli permette di reagire a ogni caso.
- **Result ovunque.** Avvolgere ogni funzione interna rende il codice rumoroso. Usalo ai bordi, dove i fallimenti sono previsti: parsing, validazione, chiamate a servizi esterni.

Librerie come `neverthrow` ed `Effect` offrono versioni più ricche, con funzioni per concatenare i risultati.

## Esercizio

Scrivi `validateEmail(input)` che restituisce `Result<string, 'invalid email'>` (valida se contiene `@`), poi `parseSignup(form)` che valida `{ age: string; email: string }` con `parseAge` e `validateEmail`, e restituisce il **primo** errore, oppure `{ age, email }` se sono validi entrambi.

<details>
<summary>Soluzione</summary>

```ts
function validateEmail(input: string): Result<string, 'invalid email'> {
  return input.includes('@') ? ok(input) : err('invalid email');
}

function parseSignup(form: { age: string; email: string }): Result<{ age: number; email: string }, AgeError | 'invalid email'> {
  const age = parseAge(form.age);
  if (!age.ok) return age;
  const email = validateEmail(form.email);
  if (!email.ok) return email;
  return ok({ age: age.value, email: email.value });
}

console.log(parseSignup({ age: '30', email: 'ada@example.com' })); // { ok: true, value: { age: 30, email: 'ada@example.com' } }
console.log(parseSignup({ age: '30', email: 'nope' }));            // { ok: false, error: 'invalid email' }
```

Il tipo restituito elenca ogni errore che `parseSignup` può produrre. Se aggiungi un nuovo controllo con un nuovo errore e dimentichi di aggiungerlo lì, TypeScript te lo segnala.

</details>

## Approfondimenti

- [Chain of Responsibility](../../behavioral/chain-of-responsibility/)
- [Publish/Subscribe](../publish-subscribe/)
- [TypeScript Handbook: Narrowing (in inglese)](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
