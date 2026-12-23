import type { App } from 'obsidian';
import { ACCOUNT_PAGE_URL, ACCOUNTS_ORIGIN, RELAY_ORIGIN } from './accountServers';

/** Where this device keeps the address of the GM's own server: in Obsidian's local storage, never in a vault's files. */
const OWN_SERVER_KEY = 'atlas-own-server';

let own: string | null = null;

/** An address as an origin (`https://table.example.org`), or null for one no server can have. */
export function readServerAddress(text: string): string | null {
  const typed = text.trim();
  if (typed === '') return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`);
    const plain = url.pathname === '/' && url.search === '' && url.hash === '' && url.username === '' && url.password === '';
    return plain && (url.protocol === 'https:' || url.protocol === 'http:') ? url.origin : null;
  } catch {
    return null;
  }
}

/** The own server this device is set to use, as kept: what counts once Obsidian starts again. */
export function savedOwnServer(app: App): string | null {
  const saved: unknown = app.loadLocalStorage(OWN_SERVER_KEY);
  return typeof saved === 'string' ? readServerAddress(saved) : null;
}

/** Keeps the own server's address for the next start; null goes back to Atlas's servers. */
export function saveOwnServer(app: App, origin: string | null): void {
  app.saveLocalStorage(OWN_SERVER_KEY, origin);
}

/** Reads the setting, once, before anything asks where the servers are: a running table never changes its server. */
export function openOwnServer(app: App): void {
  own = savedOwnServer(app);
}

/** The own server in use, or null while Atlas's servers are. */
export const ownServer = (): string | null => own;
/** The table server in use: what a join link names, and where tables are asked for. */
export const relayOrigin = (): string => own ?? RELAY_ORIGIN;
/** The account service in use, where the GM signs in. */
export const accountsOrigin = (): string => own ?? ACCOUNTS_ORIGIN;
/** The account's page on the website in use. */
export const accountPageUrl = (): string => (own === null ? ACCOUNT_PAGE_URL : `${own}/device`);

/**
 * A secret's id on the server in use: each own server has secrets of its own, so what one server
 * gave is never sent to another, nor to Atlas's.
 */
export function serverSecretId(id: string): string {
  return own === null ? id : `${id}-${own.replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`;
}
