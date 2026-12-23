import type { App } from 'obsidian';
import { afterEach, describe, expect, it } from 'vitest';
import { ACCOUNT_PAGE_URL, ACCOUNTS_ORIGIN, RELAY_ORIGIN } from '../../../src/app/account/accountServers';
import { accountPageUrl, accountsOrigin, openOwnServer, readServerAddress, relayOrigin, savedOwnServer, saveOwnServer, serverSecretId } from '../../../src/app/account/ownServer';

/** An app that keeps local storage, all this setting asks of one. */
function deviceApp(): App {
  const kept = new Map<string, unknown>();
  const storage: Pick<App, 'loadLocalStorage' | 'saveLocalStorage'> = {
    loadLocalStorage: (key) => kept.get(key) ?? null,
    saveLocalStorage: (key, value) => void (value === null ? kept.delete(key) : kept.set(key, value)),
  };
  return storage as App;
}

describe('the own server setting', () => {
  afterEach(() => openOwnServer(deviceApp()));

  it.each([
    ['https://table.example.org', 'https://table.example.org'],
    [' table.example.org/ ', 'https://table.example.org'],
    ['http://192.0.2.7:8787', 'http://192.0.2.7:8787'],
    ['https://example.org/atlas', null],
    ['https://user:word@example.org', null],
    ['ftp://example.org', null],
    ['javascript:alert(1)', null],
    ['', null],
  ])('reads %j as %j', (typed, origin) => {
    expect(readServerAddress(typed)).toBe(origin);
  });

  it('asks Atlas\'s servers while none is set', () => {
    openOwnServer(deviceApp());
    expect([relayOrigin(), accountsOrigin(), accountPageUrl()]).toEqual([RELAY_ORIGIN, ACCOUNTS_ORIGIN, ACCOUNT_PAGE_URL]);
    expect(serverSecretId('atlas-account')).toBe('atlas-account');
  });

  it('counts from the next start, for tables and the account alike', () => {
    const app = deviceApp();
    saveOwnServer(app, 'https://table.example.org');
    expect(relayOrigin()).toBe(RELAY_ORIGIN);
    openOwnServer(app);
    expect([relayOrigin(), accountsOrigin()]).toEqual(['https://table.example.org', 'https://table.example.org']);
    saveOwnServer(app, null);
    expect(savedOwnServer(app)).toBeNull();
  });

  it('keeps each server\'s sign-in apart, so no token reaches another server', () => {
    const ids = ['https://one.example.org', 'https://two.example.org'].map((origin) => {
      const app = deviceApp();
      saveOwnServer(app, origin);
      openOwnServer(app);
      return serverSecretId('atlas-account');
    });
    expect(ids).toEqual(['atlas-account-https-one-example-org', 'atlas-account-https-two-example-org']);
  });
});
