# useIsMounted Hook

A lightweight React hook that tracks whether a component is currently mounted, preventing state updates on unmounted components.

## Overview

`useIsMounted` helps prevent memory leaks and React warnings that occur when trying to update state on components that have been unmounted. This is especially useful when dealing with asynchronous operations like API calls, timeouts, or promises that may resolve after a component has unmounted.

## Problem it Solves

When performing asynchronous operations in React components, there's a risk that the operation completes after the component has been unmounted. Attempting to update state in this scenario causes the following React warning:

```
Warning: Can't perform a React state update on an unmounted component.
This is a no-op, but it indicates a memory leak in your application.
```

This hook provides a simple way to check if a component is still mounted before performing state updates.

## Installation

```typescript
import { useIsMounted } from './hooks/useIsMounted';
```

## API Reference

### Return Value

```typescript
() => boolean
```

Returns a memoized function that returns `true` if the component is currently mounted, `false` otherwise.

## Usage Examples

### Basic Usage with Fetch

```typescript
import { useIsMounted } from './hooks/useIsMounted';
import { useState, useEffect } from 'react';

function UserProfile({ userId }: { userId: number }) {
  const isMounted = useIsMounted();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    
    fetch(`/api/users/${userId}`)
      .then(response => response.json())
      .then(data => {
        if (isMounted()) {
          setUser(data);
          setLoading(false);
        }
      })
      .catch(error => {
        if (isMounted()) {
          console.error(error);
          setLoading(false);
        }
      });
  }, [userId, isMounted]);

  if (loading) return <div>Loading...</div>;
  return <div>{user?.name}</div>;
}
```

### With Async/Await

```typescript
import { useIsMounted } from './hooks/useIsMounted';
import { useState, useEffect } from 'react';

function DataFetcher() {
  const isMounted = useIsMounted();
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/data');
        const result = await response.json();
        
        if (isMounted()) {
          setData(result);
        }
      } catch (err) {
        if (isMounted()) {
          setError(err.message);
        }
      }
    }

    fetchData();
  }, [isMounted]);

  if (error) return <div>Error: {error}</div>;
  return <div>{data.length} items loaded</div>;
}
```

### With setTimeout/setInterval

```typescript
import { useIsMounted } from './hooks/useIsMounted';
import { useState, useEffect } from 'react';

function CountdownTimer({ seconds }: { seconds: number }) {
  const isMounted = useIsMounted();
  const [timeLeft, setTimeLeft] = useState(seconds);

  useEffect(() => {
    const timer = setInterval(() => {
      if (isMounted()) {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isMounted]);

  return <div>Time remaining: {timeLeft}s</div>;
}
```

### With Custom Hooks

```typescript
import { useIsMounted } from './hooks/useIsMounted';
import { useState, useCallback } from 'react';

function useApiCall<T>(apiFunction: () => Promise<T>) {
  const isMounted = useIsMounted();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiFunction();
      
      if (isMounted()) {
        setData(result);
        setLoading(false);
      }
    } catch (err) {
      if (isMounted()) {
        setError(err.message);
        setLoading(false);
      }
    }
  }, [apiFunction, isMounted]);

  return { data, loading, error, execute };
}

// Usage
function MyComponent() {
  const { data, loading, execute } = useApiCall(() => 
    fetch('/api/data').then(r => r.json())
  );

  useEffect(() => {
    execute();
  }, [execute]);

  if (loading) return <div>Loading...</div>;
  return <div>{JSON.stringify(data)}</div>;
}
```

### With Multiple Async Operations

```typescript
import { useIsMounted } from './hooks/useIsMounted';
import { useState, useEffect } from 'react';

function Dashboard() {
  const isMounted = useIsMounted();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [userData, statsData, notifData] = await Promise.all([
          fetch('/api/user').then(r => r.json()),
          fetch('/api/stats').then(r => r.json()),
          fetch('/api/notifications').then(r => r.json()),
        ]);

        if (isMounted()) {
          setUser(userData);
          setStats(statsData);
          setNotifications(notifData);
        }
      } catch (error) {
        if (isMounted()) {
          console.error('Failed to load dashboard:', error);
        }
      }
    }

    loadDashboardData();
  }, [isMounted]);

  return (
    <div>
      <UserInfo user={user} />
      <Stats data={stats} />
      <NotificationList items={notifications} />
    </div>
  );
}
```

### Preventing Race Conditions

```typescript
import { useIsMounted } from './hooks/useIsMounted';
import { useState, useEffect } from 'react';

function SearchResults({ query }: { query: string }) {
  const isMounted = useIsMounted();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    setLoading(true);

    // Simulate API call with delay
    const searchId = Date.now();
    
    fetch(`/api/search?q=${query}&id=${searchId}`)
      .then(response => response.json())
      .then(data => {
        // Only update if component is still mounted
        // and this is the latest search
        if (isMounted()) {
          setResults(data);
          setLoading(false);
        }
      });
  }, [query, isMounted]);

  if (loading) return <div>Searching...</div>;
  return <div>{results.length} results found</div>;
}
```

## Best Practices

### ✅ Do

- Check `isMounted()` before any state update in async operations
- Use it with `useCallback` to maintain referential stability
- Include it in dependency arrays when used in `useEffect`
- Use it to prevent updates from promises, timeouts, and intervals

### ❌ Don't

- Don't use it as a substitute for proper cleanup in `useEffect`
- Don't forget to still clean up subscriptions and listeners
- Don't rely solely on this for complex async flow control
- Don't use it if you can properly cancel the async operation

## Alternative Approaches

While `useIsMounted` is useful, consider these alternatives when appropriate:

### AbortController for Fetch

```typescript
useEffect(() => {
  const controller = new AbortController();
  
  fetch('/api/data', { signal: controller.signal })
    .then(response => response.json())
    .then(data => setData(data))
    .catch(error => {
      if (error.name !== 'AbortError') {
        console.error(error);
      }
    });

  return () => controller.abort();
}, []);
```

### Cleanup Functions

```typescript
useEffect(() => {
  let cancelled = false;

  fetchData().then(result => {
    if (!cancelled) {
      setData(result);
    }
  });

  return () => {
    cancelled = true;
  };
}, []);
```

## Performance Considerations

- The hook uses `useRef` which doesn't cause re-renders
- The returned function is memoized with `useCallback`
- Minimal memory footprint (single boolean ref per component)
- No additional re-render cycles

## TypeScript Support

The hook is fully typed:

```typescript
const isMounted: () => boolean = useIsMounted();
```

## Common Patterns

### Loading States

```typescript
const isMounted = useIsMounted();
const [loading, setLoading] = useState(false);

async function loadData() {
  setLoading(true);
  try {
    const data = await fetchData();
    if (isMounted()) {
      setData(data);
    }
  } finally {
    if (isMounted()) {
      setLoading(false);
    }
  }
}
```

### Error Handling

```typescript
const isMounted = useIsMounted();
const [error, setError] = useState(null);

async function saveData() {
  try {
    await api.save(data);
    if (isMounted()) {
      setError(null);
      onSuccess();
    }
  } catch (err) {
    if (isMounted()) {
      setError(err.message);
    }
  }
}
```

## License

Part of the ns-fe-exercise project.
