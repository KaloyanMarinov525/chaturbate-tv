import { useEffect, useState } from 'react';

/** Returns `value` once it has stopped changing for `delayMs`. The first value is immediate. */
export function useDebouncedValue<Value>(value: Value, delayMs: number): Value {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutHandle = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      clearTimeout(timeoutHandle);
    };
  }, [delayMs, value]);

  return debouncedValue;
}
