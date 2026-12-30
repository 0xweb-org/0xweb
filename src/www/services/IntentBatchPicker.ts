import type { BrowserAccount } from './AccountsService';
import { IntentsService } from './IntentsService';
import { IntentReview } from '../pages/intent/IntentReview';

type PickerState = {
    listing: boolean;
    batchMessage: string;
    choices: { key: string, preview: string }[];
};

export namespace IntentBatchPicker {
    export async function open(event: MouseEvent, menu: HTMLElement, m: PickerState, intents: IntentsService, chainId: number, signal: AbortSignal, sender?: BrowserAccount) {
        const rect = (event.target as HTMLElement).closest('button').getBoundingClientRect();
        const above = innerHeight - rect.bottom < 300 && rect.top > innerHeight / 2;
        menu.style.top = above ? 'auto' : rect.bottom + 6 + 'px';
        menu.style.bottom = above ? innerHeight - rect.top + 6 + 'px' : 'auto';
        menu.style.left = Math.max(12, Math.min(rect.left, innerWidth - 392)) + 'px';
        menu.style.maxHeight = Math.min(360, (above ? rect.top : innerHeight - rect.bottom) - 18) + 'px';
        menu.showPopover();
        if (m.listing) {
            return;
        }
        m.listing = true;
        m.batchMessage = '';
        if (m.choices.length) {
            m.choices = [];
        }
        try {
            const { entries, warning } = await intents.list({ signal });
            m.batchMessage = warning;
            const choices = [];
            for (const item of entries) {
                if (item.submission || (item.type === 'group' ? item.directSender : item.parentIntent != null)) {
                    continue;
                }
                const calls = item.type === 'group' ? item.intents : [item];
                if (!calls.length || calls.some(x => (item.source === 'server' && !x.tx.from) || Number(x.tx.chainId) !== chainId)) {
                    continue;
                }
                const original = item.account ?? (calls[0].tx.from && { type: 'eoa', address: calls[0].tx.from });
                if (sender && [original, item.draft?.sender].some(account => account
                    && (sender.address.toLowerCase() !== account.address.toLowerCase() || sender.type !== account.type))) {
                    continue;
                }
                const preview = calls.slice(0, 3).map(IntentReview.decode)
                    .map(call => call.target + '.' + call.name);
                if (calls.length > 3) {
                    preview.push('+' + (calls.length - 3) + ' more');
                }
                choices.push({ key: item.key, preview: preview.join(' · ') });
            }
            if (choices.length) {
                m.choices = choices;
            } else {
                m.batchMessage = 'No pending intents on this network.';
            }
        } catch (error) {
            m.batchMessage = error.message;
        } finally {
            m.listing = false;
        }
    }
}
