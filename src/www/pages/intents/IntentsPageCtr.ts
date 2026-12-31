import { $config } from '@dequanto/utils/$config';
import { ChainLabel } from '../contracts/ChainLabel';
import { IntentsService } from '../../services/IntentsService';

export class IntentsPageCtr {
    model = { busy: true, error: '', warning: '', intents: [], grouping: false, groupError: '' };
    private client = new IntentsService();
    private abort = new AbortController();

    onRenderStart() {
        void this.loadIntents();
    }

    @mask.deco.slotPrivate()
    refresh() {
        this.client.invalidate();
        void this.loadIntents();
    }

    @mask.deco.slotPrivate()
    async group() {
        const selected = this.model.intents.filter(x => x.checked);
        if (selected.length < 2) {
            this.model.groupError = 'Select two or more transactions with the same sender and network.';
            return;
        }
        this.model.grouping = true;
        this.model.groupError = '';
        try {
            const group = await this.client.groupIntents(selected.map(row => row.intent));
            if (!this.abort.signal.aborted) {
                ruta.navigate(IntentsService.href(group.key));
            }
        } catch (error) {
            this.model.groupError = error.message;
        } finally {
            this.model.grouping = false;
        }
    }

    async loadIntents() {
        this.model.groupError = '';
        this.model.busy = true;
        this.model.error = '';
        try {
            const { entries, warning } = await this.client.list({ signal: this.abort.signal });
            this.model.warning = warning;
            this.model.intents = entries.map(intent => {
                const tx = intent.type === 'group' ? intent.intents[0].tx : intent.tx;
                const chain = tx.chainId == null ? null : Number(tx.chainId);
                let platform = chain?.toString();
                if (chain != null) {
                    try {
                        platform = $config.getWeb3Options(chain).platform;
                    } catch {
                        // Keep the chain ID for unconfigured networks.
                    }
                }
                return {
                    key: intent.key,
                    intent,
                    checked: false,
                    selectable: intent.type !== 'group' && !intent.submission && (intent.source === 'local' || !!tx.from) && tx.chainId != null,
                    href: IntentsService.href(intent.key),
                    chain, platform,
                    network: platform ? ChainLabel.name(platform) : null,
                    from: intent.submission?.account.address ?? (intent.type === 'group' ? intent.directSender : null) ?? intent.draft?.sender?.address ?? intent.account?.address ?? tx.from,
                    to: intent.type === 'group' ? null : tx.to,
                    targetLabel: intent.type === 'group' ? `${intent.intents.length} transactions` : 'Contract creation'
                };
            });
        } catch (error) {
            if (!this.abort.signal.aborted) {
                this.model.error = error.message;
            }
        } finally {
            this.model.busy = false;
        }
    }

    @mask.deco.slotPrivate()
    openIntent(event: MouseEvent, href: string) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
            return;
        }
        event.preventDefault();
        ruta.navigate(href);
    }

    dispose() {
        this.abort.abort();
    }
}
