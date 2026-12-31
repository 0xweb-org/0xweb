export namespace TabIndicator {
    export function attach(nav: HTMLElement) {
        const observer = new ResizeObserver(update);
        observer.observe(nav);
        nav.querySelectorAll('button, a').forEach(tab => observer.observe(tab));
        const active = new MutationObserver(update);
        active.observe(nav, { subtree: true, attributes: true, attributeFilter: ['aria-current', 'aria-pressed'] });
        return () => {
            observer.disconnect();
            active.disconnect();
        };

        function update() {
            const tab = nav.querySelector<HTMLElement>('[aria-pressed="true"], [aria-current="page"]');
            if (!tab || !tab.offsetWidth) {
                return;
            }
            const left = tab.offsetLeft;
            const right = left + tab.offsetWidth;
            nav.style.setProperty('--tab-left', left + 'px');
            nav.style.setProperty('--tab-width', tab.offsetWidth + 'px');
            if (left < nav.scrollLeft) {
                nav.scrollLeft = left;
            } else if (right > nav.scrollLeft + nav.clientWidth) {
                nav.scrollLeft = right - nav.clientWidth;
            }
        }
    }
}
