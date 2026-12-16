import { IntentsClient } from '../../clients/IntentsClient';

export class IntentsPageCtr {
    model = { busy: true, error: '', intents: [] };
    private client = new IntentsClient();
    private abort = new AbortController();

    onRenderStart() {
        void this.loadIntents();
    }

    @mask.deco.slotPrivate()
    refresh() {
        void this.loadIntents();
    }

    async loadIntents() {
        this.model.busy = true;
        this.model.error = '';
        try {
            const intents = await this.client.getIntents({ signal: this.abort.signal });
            this.model.intents = intents.map(intent => ({
                key: intent.key,
                href: '/intent/' + encodeURIComponent(intent.key),
                chain: intent.tx.chainId == null ? 'Not specified' : BigInt(intent.tx.chainId).toString(),
                from: intent.tx.from || 'Not specified',
                to: intent.tx.to || 'Contract creation'
            }));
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
