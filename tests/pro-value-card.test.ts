import { describe, expect, it } from 'vitest';
import { Setting } from 'obsidian';
import { App } from 'obsidian-test-mocks/obsidian';
import {
	PRO_BRAT_CTA_TEXT,
	PRO_SPONSOR_CHECKOUT_URL,
	PRO_VALUE_ACTIVATION_NOTE,
	PRO_VALUE_CTA_TEXT,
	PRO_VALUE_HEADLINE,
	PRO_VALUE_PRIMARY_CTA_TEXT,
	renderProValueCard,
} from '../src/license/github-obsidian';
import BasesPropertyRepairPlugin from '../src/main';
import { BasesPropertyRepairSettingTab } from '../src/settings';
import manifest from '../manifest.json';

function fakePro(active: boolean) {
	return {
		isPro: () => active,
		hasToken: () => active,
		isChecking: () => false,
		getState: () => ({ status: active ? 'pro' : 'signed-out', lastAttemptAt: 0 }),
		onChange: () => () => undefined,
	};
}

describe('ProValueCard in settings', () => {
	it('renders the Pro value card with primary sponsor CTA, 3 Pro bullets, compare link, BRAT link, and activation note when free, and hides it when Pro', () => {
		const app = App.createConfigured__({ files: { 'a.md': '' } });
		const plugin = new BasesPropertyRepairPlugin(app as never, manifest as never);
		plugin.pro = fakePro(false) as never;
		const tab = new BasesPropertyRepairSettingTab(app as never, plugin);
		const row = tab.getSettingDefinitions().find((item) => 'name' in item && item.name === 'Pro catalog value');
		expect(row).toBeDefined();
		if (!row || !('render' in row) || !row.render || !('visible' in row) || !row.visible) throw new Error('Missing Pro value card row');
		expect(row.visible()).toBe(true);
		const setting = new Setting(document.createElement('div'));
		row.render(setting, {} as never);

		expect(PRO_VALUE_HEADLINE).toBe('One $29 payment unlocks lifetime Pro across 260+ NoteMods plugins');
		expect(setting.settingEl.textContent).toContain(PRO_VALUE_HEADLINE);

		const primaryCta = setting.settingEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta-primary');
		expect(primaryCta?.getAttribute('href')).toBe(PRO_SPONSOR_CHECKOUT_URL);
		expect(primaryCta?.getAttribute('href')).toContain('tier_id=690565');
		expect(primaryCta?.textContent).toBe(PRO_VALUE_PRIMARY_CTA_TEXT);
		expect(primaryCta?.textContent).toBe('Unlock lifetime Pro ($29 once)');

		const features = setting.settingEl.querySelectorAll('ul.pf-pro-value-card-features li');
		expect(features.length).toBe(3);

		const compareLink = setting.settingEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-cta');
		expect(compareLink?.getAttribute('href')).toBe('https://notemods.com/pro/go?p=bases-property-repair&s=settings');
		expect(compareLink?.textContent).toBe(PRO_VALUE_CTA_TEXT);
		expect(compareLink?.textContent).toBe('Compare all 260+ Pro plugins');

		const bratLink = setting.settingEl.querySelector<HTMLAnchorElement>('a.pf-pro-value-card-brat');
		expect(bratLink?.textContent).toBe(PRO_BRAT_CTA_TEXT);
		expect(bratLink?.textContent).toBe('Install 123+ Bases and MCP plugins via BRAT');

		const activationNote = setting.settingEl.querySelector<HTMLParagraphElement>('p.pf-pro-value-card-activation-note');
		expect(activationNote?.textContent).toBe(PRO_VALUE_ACTIVATION_NOTE);
		expect(activationNote?.textContent).toBe('Activate instantly with GitHub sign-in below after sponsoring. No license keys to copy.');

		plugin.pro = fakePro(true) as never;
		expect(row.visible()).toBe(false);
	});

	it('omits the features list when proFeatures is not provided', () => {
		const container = document.createElement('div');
		const card = renderProValueCard(container, { pluginId: 'bases-property-repair' });
		expect(card.querySelector('ul.pf-pro-value-card-features')).toBeNull();
	});
});
