export class HomePageCtr {
    private resize: ResizeObserver;
    private visibility: IntersectionObserver;
    private lifetime = new AbortController();
    private motion = matchMedia('(prefers-reduced-motion: reduce)');

    onRenderEnd (elements: HTMLElement[]) {
        const root = elements[0];
        document.title = '0xweb — Explore. Simulate. Execute.';
        this.setupPreview(root);
        this.setupSky(root);
    }

    private setupPreview (root: HTMLElement) {
        const find = (selector: string) => root.querySelector<HTMLElement>(selector);
        const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
        const tabs = (key: string, panelKey: string, select: (button: HTMLElement) => void) => {
            const buttons = all('[data-' + key + ']');
            const panels = all('[data-' + panelKey + ']');
            for (const button of buttons) {
                button.onclick = () => {
                    for (const item of buttons) {
                        item.classList.toggle('is-active', item === button);
                        item.setAttribute('aria-selected', String(item === button));
                    }
                    for (const panel of panels) {
                        panel.classList.toggle('is-active', panel.getAttribute('data-' + panelKey) === button.dataset[key]);
                    }
                    select(button);
                };
            }
            select(buttons.find(button => button.classList.contains('is-active')));
        };
        const positionIndicator = (tab: HTMLElement) => {
            const indicator = find('#showcaseIndicator');
            indicator.style.width = tab.offsetWidth + 'px';
            indicator.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
        };
        tabs('tab', 'panel', positionIndicator);
        tabs('dev', 'dev-pane', button => {
            const demo = devMeta[button.dataset.dev];
            find('#devFileName').textContent = demo.file;
            find('#devFileTag').textContent = demo.tag;
            find('#devCopyBtn').dataset.copy = demo.code;
        });

        const functions = all('[data-fn]');
        for (const button of functions) {
            button.onclick = () => {
                for (const item of functions) {
                    item.classList.toggle('is-selected', item === button);
                }
                const name = button.dataset.fn;
                const demo = fnMeta[name];
                find('#wsFnName').textContent = name;
                find('#wsFnSig').textContent = demo.sig;
                find('#wsReturnVal').textContent = demo.val;
                find('#wsReturnSub').textContent = demo.sub;
            };
        }
        const search = find('#fnSearchInput') as HTMLInputElement;
        search.oninput = () => {
            const query = search.value.trim().toLowerCase();
            for (const button of functions) {
                button.parentElement.hidden = !button.dataset.fn.toLowerCase().includes(query);
            }
        };
        const read = find('#wsReadBtn');
        read.onclick = () => {
            read.textContent = 'Reading…';
            setTimeout(() => read.textContent = 'Read', 260);
        };
        for (const button of all('[data-copy]')) {
            const original = button.innerHTML;
            let timer: number;
            button.onclick = async () => {
                try {
                    await navigator.clipboard.writeText(button.dataset.copy);
                    button.textContent = original.includes('<span') ? '✓ Copied' : '✓';
                } catch {
                    button.textContent = 'Copy failed';
                }
                clearTimeout(timer);
                timer = window.setTimeout(() => button.innerHTML = original, 1200);
            };
        }

        this.resize = new ResizeObserver(entries => {
            for (const { target } of entries) {
                if (target instanceof HTMLCanvasElement) {
                    this.drawStars(target);
                } else {
                    positionIndicator(find('[data-tab].is-active'));
                }
            }
        });
        this.resize.observe(find('#showcaseTabs'));
        for (const tab of all('[data-tab]')) {
            this.resize.observe(tab);
        }
    }

    private setupSky (root: HTMLElement) {
        const skies = Array.from(root.querySelectorAll<HTMLElement>('.hero-wrapper, .cta-banner'));
        const visible = new Set<Element>();
        const update = () => {
            for (const sky of skies) {
                const active = visible.has(sky) && !document.hidden && !this.motion.matches;
                sky.classList.toggle('in-view', active);
            }
        };
        this.visibility = new IntersectionObserver(entries => {
            for (const entry of entries) {
                const el = entry.target;
                if (skies.includes(el as HTMLElement)) {
                    if (entry.isIntersecting) {
                        visible.add(el);
                    } else {
                        visible.delete(el);
                    }
                } else if (entry.isIntersecting) {
                    el.classList.add('is-visible');
                    this.visibility.unobserve(el);
                }
            }
            update();
        });
        for (const sky of skies) {
            this.resize.observe(sky.querySelector('canvas'));
            this.visibility.observe(sky);
        }
        root.querySelectorAll('.reveal-up, .reveal-fade').forEach(el => this.visibility.observe(el));
        const { signal } = this.lifetime;
        document.addEventListener('visibilitychange', update, { signal });
        this.motion.addEventListener('change', update, { signal });
    }

    // Static stars are rasterized only when the canvas size changes.
    private drawStars (canvas: HTMLCanvasElement) {
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        const scale = Math.min(devicePixelRatio, 1.5);
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        ctx.scale(scale, scale);
        const count = canvas.id === 'ctaStarsCanvas' ? 50 : width < 760 ? 55 : 110;
        ctx.fillStyle = '#e2e8f0';
        for (let i = 0; i < count; i++) {
            ctx.globalAlpha = Math.random() * 0.6 + 0.2;
            ctx.beginPath();
            ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 1.2 + 0.35, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    dispose () {
        this.lifetime.abort();
        this.visibility?.disconnect();
        this.resize?.disconnect();
    }
}

const fnMeta: Record<string, { sig: string; val: string; sub: string }> = {
    balanceOf: { sig: 'function balanceOf(address _owner) view returns (uint256)', val: '12,847,592,014', sub: '12,847.592014 USDC' },
    transfer: { sig: 'function transfer(address to, uint256 value) returns (bool)', val: 'true', sub: 'Write call · requires wallet signature' },
    transferFrom: { sig: 'function transferFrom(address from, address to, uint256 value) returns (bool)', val: 'true', sub: 'Write call · requires allowance' },
    totalSupply: { sig: 'function totalSupply() view returns (uint256)', val: '32,418,904,112,480,000', sub: '32,418,904,112.48 USDC' },
    decimals: { sig: 'function decimals() view returns (uint8)', val: '6', sub: 'uint8' },
    symbol: { sig: 'function symbol() view returns (string)', val: '"USDC"', sub: 'string' },
    name: { sig: 'function name() view returns (string)', val: '"USD Coin"', sub: 'string' },
    allowance: { sig: 'function allowance(address owner, address spender) view returns (uint256)', val: '5,000,000,000', sub: '5,000.00 USDC' },
    approve: { sig: 'function approve(address spender, uint256 value) returns (bool)', val: 'true', sub: 'Write call · updates allowance' },
    approveMax: { sig: 'function approve(address spender, uint256 type(uint256).max) returns (bool)', val: 'true', sub: 'Write call · unlimited allowance' }
};

const devMeta: Record<string, { file: string; tag: string; code: string }> = {
    cli: {
        file: 'terminal',
        tag: 'CLI',
        code: 'npm install -g 0xweb\n0xweb i 0x5F4eC3Df9cbd43714FE2740f5E3616155c5b8419 --name ChainlinkOracleEth --chain eth\n0xweb c read ChainlinkOracleEth latestAnswer'
    },
    ts: {
        file: 'chainlink-oracle.ts',
        tag: 'Contract',
        code: 'import { ChainlinkOracleEth } from "0xc/ChainlinkOracleEth";\n\nconst oracle = new ChainlinkOracleEth();\nconst decimals = await oracle.decimals();\nconst price = await oracle.latestAnswer();\nconsole.log(decimals, price);'
    },
    rest: {
        file: 'GET /api/c/read',
        tag: 'HTTP',
        code: 'GET /api/c/read/ChainlinkOracleEth/latestAnswer?chain=eth'
    },
    mcp: {
        file: 'mcp-session',
        tag: 'MCP',
        code: 'Read the latest ETH/USD price from the installed Chainlink oracle.'
    }
};
