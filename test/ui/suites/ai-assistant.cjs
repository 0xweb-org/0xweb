module.exports = async ({ send, evaluate, check, ready, delay, baseUrl, errors, screenshot }) => {
    await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
        window.aiSessions = [];
        Object.defineProperty(window, 'LanguageModel', { configurable: true, value: {
            availability: async () => 'downloadable',
            create: async options => {
                const monitor = new EventTarget();
                options.monitor(monitor);
                monitor.dispatchEvent(Object.assign(new Event('downloadprogress'), { loaded: 0.5 }));
                await new Promise(resolve => setTimeout(resolve, 100));
                const session = new EventTarget();
                session.options = options;
                session.prompts = [];
                session.destroy = () => { session.destroyed = true; };
                session.promptStreaming = (prompt, { signal }) => {
                    session.prompts.push(prompt);
                    return new ReadableStream({ start(controller) {
                        controller.enqueue('Root gas: ');
                        const timer = setTimeout(() => { controller.enqueue('269031 <b>literal</b>'); controller.close(); }, 150);
                        signal.addEventListener('abort', () => { clearTimeout(timer); controller.error(new DOMException('Stopped', 'AbortError')); });
                    }});
                };
                window.aiSessions.push(session);
                return session;
            }
        }});
    ` });
    await send('Page.navigate', { url: `${baseUrl}/devbook/tx-traces` });
    await ready();
    for (let attempt = 0; attempt < 100; attempt++) {
        if (await evaluate("!!document.querySelector('.tx-traces-ask-ai')")) {
            break;
        }
        await delay(100);
    }
    check(await evaluate("document.querySelector('.ai-assistant').hidden"), 'assistant initially hidden');
    await evaluate("document.querySelector('.tx-traces-ask-ai').click()");
    await delay(100);
    check(await evaluate("!document.querySelector('.ai-assistant').hidden && !document.querySelector('dialog[open]')"), 'opens nonmodal sidebar');
    check(await evaluate("document.querySelector('.ai-assistant-status').classList.contains('warning') && document.querySelector('.ai-assistant-status').textContent.trim() === 'Ready to start' && getComputedStyle(document.querySelector('.ai-assistant-welcome')).display !== 'none'"), 'yellow ready-to-start badge and welcome');
    await evaluate("document.querySelector('.ai-assistant-start').click()");
    await delay(40);
    check(await evaluate("document.querySelector('.ai-assistant-status').textContent.includes('50%')"), 'download progress');
    await delay(200);
    check(await evaluate("document.querySelector('.ai-assistant-status').classList.contains('ready') && document.querySelector('.ai-assistant-status').textContent.trim() === 'Local AI'"), 'green Local AI badge');
    await screenshot('welcome');
    check(await evaluate("aiSessions[0].options.initialPrompts[0].content.includes('269031') && aiSessions[0].options.initialPrompts[0].content.includes('borrow') && aiSessions[0].options.initialPrompts[0].content.includes('abiRef') && aiSessions[0].options.initialPrompts[0].content.length < mask.Compo.find(window.app, 'AiAssistant').context.length * 0.75"), 'compact trace provided as context');
    await evaluate("document.querySelector('.ai-assistant-suggestions button').click()");
    check(await evaluate("document.querySelector('.ai-assistant textarea').value === document.querySelector('.ai-assistant-suggestions button').textContent.trim()"), 'suggested question fills composer');
    await evaluate("var input = document.querySelector('.ai-assistant textarea'); input.value = 'Which call used the most gas?'; input.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.ai-assistant-send').click()");
    check(await evaluate("getComputedStyle(document.querySelector('.ai-assistant-welcome')).display === 'none' && document.querySelector('.ai-assistant-status').classList.contains('working') && document.querySelector('.ai-assistant-status').textContent.trim() === 'Thinking'"), 'first question hides welcome and shows blue Thinking badge');
    await delay(300);
    check(await evaluate("document.querySelector('.ai-assistant-messages').textContent.includes('Root gas: 269031 <b>literal</b>') && !document.querySelector('.ai-assistant-messages b')"), 'streamed text rendered safely');
    await evaluate("input.value = 'And its children?'; input.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.ai-assistant-send').click()");
    await delay(300);
    check(await evaluate("aiSessions.length === 1 && aiSessions[0].prompts.length === 2"), 'follow-up uses same session');
    await evaluate("document.querySelector('.ai-assistant-close').click(); document.querySelector('.tx-traces-ask-ai').click()");
    await delay(100);
    check(await evaluate("aiSessions.length === 1 && document.querySelectorAll('.ai-assistant-messages article').length === 4"), 'reopening preserves chat');
    await evaluate("input.value = 'Stop this reply'; input.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.ai-assistant-send').click()");
    await delay(30);
    await evaluate("document.querySelector('.ai-assistant-stop').click()");
    await delay(200);
    check(await evaluate("!mask.Compo.find(window.app, 'AiAssistant').model.busy && document.querySelector('.ai-assistant-status').textContent.trim() === 'Stopped'"), 'stop aborts generation');
    await screenshot('sidebar');
    check(await evaluate("document.querySelector('.ai-assistant-messages').clientHeight >= 100"), 'conversation stays visible');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
    await delay(100);
    check(await evaluate("document.querySelector('.ai-assistant').getBoundingClientRect().right <= innerWidth && document.querySelector('.ai-assistant').getBoundingClientRect().left >= 0"), 'sidebar fits mobile viewport');
    await screenshot('mobile');
    await evaluate("var assistant = mask.Compo.find(window.app, 'AiAssistant'); assistant.open({ type: 'transaction', id: 'new', data: { gasUsed: '12', calls: [] } });");
    await delay(100);
    check(await evaluate("aiSessions[0].destroyed && document.querySelectorAll('.ai-assistant-messages article').length === 0"), 'new context clears and destroys old session');
    check(await evaluate("getComputedStyle(document.querySelector('.ai-assistant-welcome')).display !== 'none'"), 'new context restores welcome');
    await evaluate("document.querySelector('.ai-assistant-start').click(); assistant.open({ type: 'receipt', id: 'replacement', data: {} });");
    await delay(250);
    check(await evaluate("aiSessions[1].destroyed && !assistant.model.ready"), 'late session from previous context is destroyed');
    await evaluate("LanguageModel.create = async () => { throw new DOMException('Too large', 'QuotaExceededError'); }; document.querySelector('.ai-assistant-start').click()");
    await delay(100);
    check(await evaluate("document.querySelector('.ai-assistant-error').textContent.includes('context limit') && !assistant.model.busy"), 'oversized context shows actionable error');
    await evaluate("assistant.close(); Object.defineProperty(window, 'LanguageModel', { value: undefined }); assistant.open({ type: 'address', id: 'address', data: {} });");
    await delay(100);
    check(await evaluate("document.querySelector('.ai-assistant-availability').textContent.includes('unavailable')"), 'unsupported browser explained');
    check(errors.length === 0, JSON.stringify(errors));
};

