import type { App } from 'obsidian';
import { t } from '../i18n';
import type { AtlasSettingSection } from '../settings/settingSections';
import { addSettingButton } from '../ui/atlasButton';
import { showNotice } from '../ui/notice';
import { accountSettingsSection } from './accountSettingsSection';
import type { AtlasAccount } from './AtlasAccount';
import { readServerAddress, savedOwnServer, saveOwnServer } from './ownServer';

/** The settings' own server: where online tables run instead of Atlas's servers. */
function ownServerSettingsSection(app: App): AtlasSettingSection {
  return {
    heading: t('account.ownServer.heading'),
    rows: [{
      name: t('account.ownServer.name'),
      desc: t('account.ownServer.desc'),
      aliases: ['self-hosted', 'server', 'online'],
      render: (setting) => {
        let typed = savedOwnServer(app) ?? '';
        const save = (): void => {
          const origin = readServerAddress(typed);
          if (origin === null && typed.trim() !== '') {
            showNotice(t('account.ownServer.invalid'));
            return;
          }
          saveOwnServer(app, origin);
          showNotice(t(origin === null ? 'account.ownServer.cleared' : 'account.ownServer.saved'));
        };
        setting.addText((text) => text.setPlaceholder('https://table.example.org').setValue(typed).onChange((value) => (typed = value)));
        addSettingButton(setting, { text: t('account.ownServer.save'), variant: 'default', onClick: save });
      },
    }],
  };
}

/** The settings' account: who is signed in, then the server they sign in on. */
export const accountSettingsSections = (app: App, account: AtlasAccount): AtlasSettingSection[] => [accountSettingsSection(account), ownServerSettingsSection(app)];
