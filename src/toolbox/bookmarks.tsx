import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { tools, type ToolId } from './catalog';

const storageKey = 'toolbox.savedTools';

type Bookmarks = {
  saved: readonly ToolId[];
  ready: boolean;
  pending: boolean;
  error: string | null;
  retry: () => void;
  toggle: (id: ToolId) => Promise<void>;
};

const BookmarksContext = createContext<Bookmarks | null>(null);

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<ToolId[]>([]);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const writing = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey)
      .then((value) => {
        const stored: unknown = value === null ? [] : JSON.parse(value);
        if (!Array.isArray(stored)) throw new Error('Invalid saved list');
        if (active) {
          setSaved(tools.filter(({ id }) => stored.includes(id)).map(({ id }) => id));
          setReady(true);
        }
      })
      .catch(() => {
        if (active) setError('Couldn’t load saved tools.');
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  async function toggle(id: ToolId) {
    if (!ready || writing.current) return;
    writing.current = true;
    setPending(true);
    setError(null);
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      setSaved(next);
    } catch {
      setError('Couldn’t update saved tools. Try again.');
    } finally {
      writing.current = false;
      setPending(false);
    }
  }

  function retry() {
    setError(null);
    setAttempt((previous) => previous + 1);
  }

  return (
    <BookmarksContext.Provider value={{ saved, ready, pending, error, retry, toggle }}>
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarks() {
  const bookmarks = useContext(BookmarksContext);
  if (!bookmarks) throw new Error('BookmarksProvider is missing');
  return bookmarks;
}
