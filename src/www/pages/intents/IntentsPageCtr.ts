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
        void this.loadIntents();
    }

    @mask.deco.slotPrivate()
    async group() {
        const selected = this.model.intents.filter(x => x.checked);
        const keys = selected.map(x => x.key);
        if (selected.some(x => x.source !== selected[0].source)) {
            this.model.groupError = 'Group browser and server intents separately.';
            return;
        }
        if (keys.length < 2) {
            this.model.groupError = 'Select two or more transactions with the same sender and network.';
            return;
        }
        this.model.grouping = true;
        this.model.groupError = '';
        try {
            const source = selected[0].source;
            const group = await this.client.store(source).groupIntents(keys);
            if (!this.abort.signal.aborted) {
                ruta.navigate(IntentsService.href(source, group.key));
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
            this.model.intents = entries.map(({ source, intent }) => {
                const tx = intent.type === 'group' ? intent.intents[0].tx : intent.tx;
                return {
                    key: intent.key,
                    source, sourceLabel: source === 'local' ? 'Browser' : 'Server',
                    checked: false,
                    selectable: intent.type !== 'group' && !intent.submission && (source === 'local' || !!tx.from) && tx.chainId != null,
                    href: IntentsService.href(source, intent.key),
                    chain: tx.chainId == null ? 'Not specified' : BigInt(tx.chainId).toString(),
                    from: intent.submission?.account.address ?? intent.draft?.sender?.address ?? intent.account?.address ?? tx.from ?? 'Not specified',
                    to: intent.type === 'group' ? `${intent.intents.length} transactions` : tx.to || 'Contract creation'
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
