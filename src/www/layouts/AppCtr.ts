import { WebConfigService } from '../services/WebConfigService';

const publicNoticeKey = '0xweb/public-notice-dismissed';

export class AppCtr {
    isHome = window.location.pathname === '/';
    scope = {
        section: window.location.pathname.split('/')[1] || 'contracts',
        showPublicNotice: false
    };

    async onRenderStart() {
        if (!this.isHome) {
            await new WebConfigService().load();
            this.scope.showPublicNotice = WebConfigService.isPublic && !localStorage.getItem(publicNoticeKey);
        }
    }

    @mask.deco.slotPrivate()
    dismissPublicNotice() {
        this.scope.showPublicNotice = false;
        localStorage.setItem(publicNoticeKey, '1');
    }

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
