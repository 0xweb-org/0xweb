export type HttpParams = Record<string, string | number | boolean | bigint | null | undefined | readonly (string | number | boolean | bigint)[]>;

export interface HttpOptions {
    params?: HttpParams;
    signal?: AbortSignal;
}

export interface HttpPostOptions extends HttpOptions {
    url: string;
    body?: unknown;
}

export class HttpError extends Error {
    constructor(message: string, public readonly status: number) {
        super(message);
        this.name = 'HttpError';
    }
}

/** JSON HTTP transport shared by browser API clients. */
export class HttpClient {
    constructor(
        private readonly baseUrl = globalThis.document?.querySelector<HTMLMetaElement>('meta[name="0xweb-api"]')?.content || '/api',
        private readonly fetcher: typeof fetch = globalThis.fetch.bind(globalThis)
    ) {}

    get<T>(url: string, options: HttpOptions = {}): Promise<T> {
        return this.request<T>(url, options.params, { method: 'GET', signal: options.signal });
    }

    post<T>({ url, params, body, signal }: HttpPostOptions): Promise<T> {
        return this.request<T>(url, params, this.postOptions(body, signal));
    }

    async *postStream<T>({ url, params, body, signal }: HttpPostOptions): AsyncGenerator<T> {
        const response = await this.fetcher(this.resolveUrl(url, params), this.postOptions(body, signal));
        if (!response.ok || !response.body || !response.headers.get('content-type')?.includes('application/x-ndjson')) {
            await this.readJson(response);
            throw new Error('Expected an NDJSON stream. Check the server version.');
        }
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let pending = '';
        try {
            while (true) {
                const { value, done } = await reader.read();
                const lines = (pending + (value ?? '')).split('\n');
                pending = done ? '' : lines.pop();
                for (const line of lines) {
                    if (!line.trim()) {
                        continue;
                    }
                    const item = JSON.parse(line);
                    if (item.type === 'error') {
                        throw new Error(item.message || 'Stream failed');
                    }
                    yield item;
                }
                if (done) {
                    return;
                }
            }
        } finally {
            // A terminal record can arrive before the transport finishes closing.
            void reader.cancel().catch(() => {});
            reader.releaseLock();
        }
    }

    private postOptions(body: unknown, signal?: AbortSignal): RequestInit {
        return {
            cache: 'no-store',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body, (_key, value) =>
                typeof value === 'bigint' ? '0x' + value.toString(16) : value),
            signal
        };
    }

    private resolveUrl(url: string, params?: HttpParams): string {
        const path = /^(?:https?:)?\/\//i.test(url)
            ? url
            : this.baseUrl.replace(/\/+$/, '') + '/' + url.replace(/^\/+/, '');
        const hashIndex = path.indexOf('#');
        const hash = hashIndex < 0 ? '' : path.slice(hashIndex);
        const withoutHash = hashIndex < 0 ? path : path.slice(0, hashIndex);
        const queryIndex = withoutHash.indexOf('?');
        const pathname = queryIndex < 0 ? withoutHash : withoutHash.slice(0, queryIndex);
        const query = new URLSearchParams(queryIndex < 0 ? '' : withoutHash.slice(queryIndex + 1));
        for (const [key, value] of Object.entries(params ?? {})) {
            if (value == null) continue;
            query.delete(key);
            for (const item of Array.isArray(value) ? value : [value]) {
                query.append(key, String(item));
            }
        }
        const search = query.toString();
        return pathname + (search ? '?' + search : '') + hash;
    }

    private async request<T>(url: string, params: HttpParams | undefined, options: RequestInit): Promise<T> {
        const response = await this.fetcher(this.resolveUrl(url, params), { cache: 'no-store', ...options });
        return this.readJson(response);
    }

    private async readJson(response: Response) {
        const text = await response.text();
        let data;
        try { data = text ? JSON.parse(text) : null; } catch {
            if (response.ok) throw new Error('Invalid JSON response from the HTTP API.');
        }
        if (!response.ok) {
            throw new HttpError(
                data?.error?.message || data?.message || (typeof data?.error === 'string' ? data.error : null)
                    || text || 'HTTP request failed (' + response.status + ').',
                response.status
            );
        }
        return data;
    }
}
