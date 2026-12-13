import { useState, useEffect } from 'react';
/**
 * useDebounce Hook
 * Delays updating a value until after the specified delay has passed
 * without further changes, with proper timer cleanup.
 */
export function useDebounce(value, delayMs = 300) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delayMs);
        return () => {
            clearTimeout(handler);
        };
    }, [value, delayMs]);
    return debouncedValue;
}
