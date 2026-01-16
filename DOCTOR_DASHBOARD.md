# Doctor Dashboard Documentation

## Overview

Complete Doctor dashboard for managing patient queues with token-based system.

## Features

### ✅ Queue Management
- **View Today's Queue**: See all tokens for today
- **Call Next Token**: Automatically calls the next waiting token
- **Skip Token**: Skip current token (moves to skipped status)
- **Mark Completed**: Mark token as completed

### ✅ Live Queue Display
- **Waiting Queue**: Shows all waiting tokens in order
- **Currently Serving**: Highlighted display of active token
- **Completed**: List of completed tokens today
- **Skipped**: List of skipped tokens

### ✅ Statistics
- Real-time counts for:
  - Waiting tokens
  - Currently serving
  - Completed today
  - Skipped tokens

## File Structure

```
src/
├── app/doctor/
│   └── page.tsx                    # Doctor dashboard
└── lib/database/
    ├── queue-queries.ts            # Queue & token operations
    └── queries.ts                   # Doctor lookup functions
```

## Queue Operations

### Get Today's Queue
```typescript
const queue = await getTodayQueue(doctorId);
const tokens = await getTodayTokens(doctorId);
```

### Call Next Token
```typescript
const nextToken = await getNextWaitingToken(queueId);
await callNextToken(nextToken.id);
```

### Skip Token
```typescript
await skipToken(tokenId);
```

### Complete Token
```typescript
await completeToken(tokenId);
```

## UI Components

### Header
- Date display
- "Call Next Token" button (disabled when no tokens waiting or already serving)

### Statistics Cards
- 4 cards showing counts for each status
- Color-coded (yellow=waiting, blue=serving, green=completed, red=skipped)

### Currently Serving Section
- Large highlighted card
- Shows token number, patient name, age, problem
- Skip and Complete buttons

### Waiting Queue
- Grid layout of waiting tokens
- Shows token number, patient name, age, problem
- Appointment type badge

### Completed/Skipped Sections
- Compact display of completed/skipped tokens
- Only shown if tokens exist

## Token Status Flow

```
waiting → serving → completed
   │                    │
   └────────────────────┴──→ skipped
```

## Real-Time Integration (Prepared)

The dashboard is structured to easily add real-time updates:

```typescript
// TODO: Real-time subscription setup
const setupRealtimeSubscription = () => {
  if (!doctorId || !queue) return;

  const channel = supabase
    .channel(`doctor-queue-${doctorId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'tokens',
        filter: `queue_id=eq.${queue.id}`,
      },
      () => {
        loadQueue(); // Refresh queue on any change
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};
```

## Doctor Account Linking

The dashboard automatically:
1. Finds doctor record by `user_id` (from users table)
2. Falls back to email lookup if user_id not found
3. Shows warning if doctor record not found

## Usage Flow

1. **Doctor logs in** → Dashboard loads
2. **System finds doctor record** → Links user to doctor
3. **Queue loads** → Shows today's tokens
4. **Call Next** → Next waiting token becomes "serving"
5. **Complete/Skip** → Token moves to completed/skipped
6. **Queue updates** → Statistics and display refresh

## Error Handling

- Doctor not found → Shows helpful message
- No clinic assigned → Shows warning
- Queue load fails → Shows error alert
- Action fails → Shows error alert with console logging

## Future Enhancements

- [ ] Real-time updates via Supabase subscriptions
- [ ] Sound notification when token called
- [ ] Estimated wait time display
- [ ] Patient history view
- [ ] Queue pause/resume functionality
- [ ] Print token receipt
- [ ] Voice announcement integration

## Testing Checklist

- [x] Load today's queue
- [x] Call next token
- [x] Skip token
- [x] Complete token
- [x] Display waiting queue
- [x] Show currently serving
- [x] Display statistics
- [x] Handle no tokens state
- [x] Handle doctor not found
- [x] Error handling

## Notes

- Uses new queue-schema.sql structure (tokens/queues tables)
- Automatically creates queue if doesn't exist
- Token numbers are sequential per queue
- Status transitions are atomic
- Prepared for real-time subscriptions
