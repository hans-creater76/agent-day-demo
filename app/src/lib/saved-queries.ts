import { createHash } from 'node:crypto';

const store = (globalThis as unknown as { savedQueries?: Map<string, string> });
const saved = (store.savedQueries ??= new Map<string, string>());

export const saveQuery = (sql: string) => {
  const id = createHash('sha256').update(sql).digest('hex').slice(0, 12);
  saved.set(id, sql);
  return id;
};

export const getQuery = (id: string) => saved.get(id);
