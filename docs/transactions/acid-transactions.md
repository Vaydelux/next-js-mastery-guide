---
sidebar_position: 1
title: Database Transactions & ACID
---

# Database Transactions & ACID

Ensure data consistency with atomic operations.

## ACID Properties

- **Atomicity**: All or nothing
- **Consistency**: Valid state
- **Isolation**: No interference
- **Durability**: Persisted

## Basic Transaction

```typescript
export async function transferMoney(from: number, to: number, amount: number) {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // Debit from sender
    await client.query(
      'UPDATE accounts SET balance = balance - $1 WHERE id = $2',
      [amount, from]
    );
    
    // Credit to receiver
    await client.query(
      'UPDATE accounts SET balance = balance + $1 WHERE id = $2',
      [amount, to]
    );
    
    await client.query('COMMIT');
    return { success: true };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
```

## Key Takeaways

✅ Atomicity ensures consistency  
✅ Always rollback on error  
✅ Use appropriate isolation levels  
