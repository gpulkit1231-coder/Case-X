import { useState, useEffect, useCallback } from 'react';
/**
 * useLocalStorage Hook
 * Reads and persists state in window.localStorage with safe JSON parsing,
 * malformed value recovery, error handling, and reset capabilities.
 */
export function useLocalStorage(key, initialValue) {
    // Read initial stored value or fallback safely
    const readValue = useCallback(() => {
        if (typeof window === 'undefined') {
            return initialValue;
        }
        try {
            const item = window.localStorage.getItem(key);
            if (item === null) {
                return initialValue;
            }
            return JSON.parse(item);
        }
        catch (error) {
            console.warn(`[useLocalStorage] Error reading localStorage key "${key}":`, error);
            return initialValue;
        }
    }, [key, initialValue]);
    const [storedValue, setStoredValue] = useState(readValue);
    // Set new value and persist
    const setValue = useCallback((value) => {
        try {
            setStoredValue(prev => {
                const nextValue = value instanceof Function ? value(prev) : value;
                if (typeof window !== 'undefined') {
                    window.localStorage.setItem(key, JSON.stringify(nextValue));
                }
                return nextValue;
            });
        }
        catch (error) {
            console.warn(`[useLocalStorage] Error setting localStorage key "${key}":`, error);
        }
    }, [key]);
    // Reset to default
    const resetValue = useCallback(() => {
        try {
            if (typeof window !== 'undefined') {
                window.localStorage.removeItem(key);
            }
            setStoredValue(initialValue);
        }
        catch (error) {
            console.warn(`[useLocalStorage] Error resetting localStorage key "${key}":`, error);
        }
    }, [key, initialValue]);
    // Sync if another tab or window updates localStorage
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === key && e.newValue !== null) {
                try {
                    setStoredValue(JSON.parse(e.newValue));
                }
                catch {
                    setStoredValue(initialValue);
                }
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [key, initialValue]);
    return [storedValue, setValue, resetValue];
}
