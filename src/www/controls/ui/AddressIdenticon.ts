export namespace AddressIdenticon {
    /** A stable decorative pattern. Only numeric values enter the SVG. */
    export function toDataUrl(address: string) {
        let hash = 2_166_136_261;
        for (const char of address.toLowerCase()) {
            hash = Math.imul(hash ^ char.charCodeAt(0), 16_777_619);
        }
        const hue = (hash >>> 0) % 360;
        const colors = [`hsl(${hue},70%,52%)`, `hsl(${(hue + 38) % 360},65%,77%)`];
        const cells: string[] = [];
        for (let i = 0; i < 9; i++) {
            const bits = (hash >>> (i * 3)) & 7;
            if (bits < 3 && i !== 4 && i !== 8) {
                continue;
            }
            const x = 3 + (i % 3) * 8;
            const y = 3 + Math.floor(i / 3) * 8;
            cells.push(`<rect x="${x}" y="${y}" width="6" height="6" rx="1.5" fill="${colors[bits % 2]}"/>`);
        }
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28">${cells.join('')}</svg>`;
        return 'data:image/svg+xml,' + encodeURIComponent(svg);
    }
}
