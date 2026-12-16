export class AppCtr {
    scope = { section: window.location.pathname.split('/')[1] || 'contracts' };

    private updateSection = () => {
        this.scope.section = window.location.pathname.split('/')[1] || 'contracts';
    };

    @mask.deco.slotPrivate()
    go(event: MouseEvent, path: string) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        ruta.navigate(path);
        this.updateSection();
    }

    @mask.deco.slotPrivate()
    skipToContent(event: MouseEvent) {
        event.preventDefault();
        document.getElementById('main-content')?.focus();
    }

    onRenderEnd() {
        ruta.on('^/', this.updateSection);
        document.getElementById('app-loader')?.remove();
    }

    dispose() {
        ruta.off('^/', this.updateSection);
    }
}
