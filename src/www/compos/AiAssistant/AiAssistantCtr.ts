import { LocalAiService } from '../../services/LocalAiService';

export interface AiAssistantContext {
    type: 'transaction' | 'contract' | 'receipt' | 'address';
    id: string;
    data: unknown;
    suggestedQuestions?: string[];
}

export class AiAssistantCtr {
    model = {
        visible: false, busy: false, ready: false, available: false,
        title: '', status: '', badge: 'Checking', tone: 'neutral', error: '', prompt: '', suggestedQuestions: [] as string[],
        messages: [] as { role: string; text: string }[]
    };
    private service = new LocalAiService();
    private session: Awaited<ReturnType<LocalAiService['create']>>;
    private lifetime = new AbortController();
    private request: AbortController;
    private context = '';
    private opener: HTMLElement;

    async open(context: AiAssistantContext) {
        this.opener = document.activeElement as HTMLElement;
        const serialized = JSON.stringify(context, (_key, value) => typeof value === 'bigint' ? value.toString() : value);
        if (serialized !== this.context) {
            this.reset();
            this.context = serialized;
            this.model.title = `${context.type} · ${context.id}`;
            if (this.model.suggestedQuestions.length > 0) {
                this.model.suggestedQuestions.splice(0);
            }
            for (const question of context.suggestedQuestions ?? []) {
                this.model.suggestedQuestions.push(question);
            }
        }
        this.model.visible = true;
        const lifetime = this.lifetime;
        this.focus();
        if (this.model.ready || this.model.busy) {
            return;
        }
        this.model.status = 'Checking local model...';
        Object.assign(this.model, { badge: 'Checking', tone: 'neutral' });
        try {
            const availability = await this.service.availability();
            if (lifetime.signal.aborted) {
                return;
            }
            this.model.available = availability !== 'unavailable';
            Object.assign(this.model, { badge: this.model.available ? 'Ready to start' : 'Unavailable', tone: 'warning' });
            this.model.status = availability === 'available' ? 'Local model ready to start.'
                : availability === 'unavailable' ? 'Chrome local AI is unavailable. Use a supported Chrome browser with the Prompt API enabled.'
                : 'Start local AI to download or prepare the model. The first download may take a few minutes.';
        } catch (error) {
            if (!lifetime.signal.aborted) {
                this.model.error = error.message || String(error);
                Object.assign(this.model, { badge: 'Error', tone: 'error' });
            }
        }
    }

    @mask.deco.slotPrivate()
    async start() {
        if (this.model.busy || this.model.ready || !this.model.available) {
            return;
        }
        const lifetime = this.lifetime;
        Object.assign(this.model, { busy: true, error: '', status: 'Preparing local model...', badge: 'Preparing', tone: 'working' });
        try {
            // Called directly from a click so Chrome can request the model download.
            const session = await this.service.create(this.context, lifetime.signal, fraction => {
                if (!lifetime.signal.aborted) {
                    this.model.status = `Downloading model: ${Math.round(fraction * 100)}%`;
                    Object.assign(this.model, { badge: `Downloading ${Math.round(fraction * 100)}%`, tone: 'working' });
                }
            });
            if (lifetime.signal.aborted) {
                session.destroy();
                return;
            }
            this.session = session;
            session.addEventListener('contextoverflow', () => {
                this.model.status = 'Earlier chat messages were dropped to make room. Trace context is retained.';
            });
            Object.assign(this.model, { ready: true, status: 'Context loaded. Ask a question.', badge: 'Local AI', tone: 'ready' });
            this.focus();
        } catch (error) {
            debugger;
            if (!lifetime.signal.aborted) {
                this.model.error = this.errorText(error);
                Object.assign(this.model, { badge: 'Error', tone: 'error' });
            }
        } finally {
            if (!lifetime.signal.aborted) {
                this.model.busy = false;
            }
        }
    }

    @mask.deco.slotPrivate()
    suggest(event: Event) {
        this.model.prompt = (event.currentTarget as HTMLElement).textContent;
        this.focus();
    }

    @mask.deco.slotPrivate()
    input(event: Event) {
        this.model.prompt = (event.target as HTMLTextAreaElement).value;
    }

    @mask.deco.slotPrivate()
    keydown(event: KeyboardEvent) {
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            void this.send();
        }
    }

    @mask.deco.slotPrivate()
    async send() {
        const prompt = this.model.prompt.trim();
        if (!prompt || !this.session || this.model.busy) {
            return;
        }
        const request = this.request = new AbortController();
        const answer = { role: 'Assistant', text: '' };
        this.model.messages.push({ role: 'You', text: prompt });
        this.model.messages.push(answer);
        Object.assign(this.model, { prompt: '', busy: true, error: '', status: 'Thinking...', badge: 'Thinking', tone: 'working' });
        let reader: ReadableStreamDefaultReader<string>;
        try {
            reader = this.session.promptStreaming(prompt, { signal: request.signal }).getReader();
            while (true) {
                const chunk = await reader.read();
                if (request.signal.aborted || chunk.done) {
                    break;
                }
                answer.text += chunk.value;
                this.scroll();
            }
            if (!request.signal.aborted) {
                this.model.status = 'Ready';
                Object.assign(this.model, { badge: 'Local AI', tone: 'ready' });
            }
        } catch (error) {
            if (!request.signal.aborted) {
                this.model.error = this.errorText(error);
                Object.assign(this.model, { badge: 'Error', tone: 'error' });
            }
        } finally {
            reader?.releaseLock();
            if (this.request === request) {
                this.model.busy = false;
                this.request = null;
                this.focus();
            }
        }
    }

    @mask.deco.slotPrivate()
    stop() {
        this.request?.abort();
        if (this.request) {
            this.model.status = 'Stopped';
            Object.assign(this.model, { badge: 'Stopped', tone: 'warning' });
        }
    }

    @mask.deco.slotPrivate()
    newChat() {
        this.reset();
        void this.open(JSON.parse(this.context));
    }

    @mask.deco.slotPrivate()
    close() {
        this.stop();
        if (!this.model.ready) {
            this.reset();
        }
        this.model.visible = false;
        this.opener?.focus();
    }

    private reset() {
        this.request?.abort();
        this.request = null;
        this.lifetime.abort();
        this.session?.destroy();
        this.session = null;
        this.lifetime = new AbortController();
        if (this.model.messages.length > 0) {
            this.model.messages.splice(0);
        }
        Object.assign(this.model, { ready: false, busy: false, available: false, error: '', prompt: '' });
    }

    private errorText(error: Error) {
        return error.name === 'QuotaExceededError'
            ? 'The trace or conversation exceeds the local model context limit. Try a smaller trace or a shorter question.'
            : error.message || String(error);
    }

    private focus() {
        requestAnimationFrame(() => {
            if (this.model.visible) {
                document.querySelector<HTMLElement>(this.model.ready ? '.ai-assistant textarea' : '.ai-assistant-close')?.focus();
            }
        });
    }

    private scroll() {
        const messages = document.querySelector('.ai-assistant-messages');
        if (messages) {
            messages.scrollTop = messages.scrollHeight;
        }
    }

    dispose() {
        this.reset();
        this.lifetime.abort();
    }
}
