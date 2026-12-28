import type { ContractInfo } from '../../../clients/ContractsClient';

export interface SourceNode {
    name: string;
    path: string;
    children?: SourceNode[];
    expanded?: boolean;
    index?: number;
}

export namespace ContractSourceTree {
    export function create(files: ContractInfo['files'], contractName: string) {
        const paths = files.map(file => file.path.split(/[\\/]+/).filter(part => part && part !== '.'));
        const prefix = paths[0]?.slice(0, -1) ?? [];
        while (prefix.length && !paths.every(parts => parts.length > prefix.length && prefix.every((part, i) => parts[i] === part))) {
            prefix.pop();
        }
        const relative = paths.map(parts => parts.slice(prefix.length));
        const main = relative.findIndex(parts => parts[parts.length - 1] === contractName + '.sol');
        const selected = Math.max(0, main);
        const roots: SourceNode[] = [];
        const folders = new Map<string, SourceNode>();
        relative.forEach((parts, index) => {
            let children = roots;
            let path = '';
            for (const name of parts.slice(0, -1)) {
                path = path ? path + '/' + name : name;
                let folder = folders.get(path);
                if (!folder) {
                    folder = { name, path, children: [], expanded: false };
                    folders.set(path, folder);
                    children.push(folder);
                }
                if (index === selected) {
                    folder.expanded = true;
                }
                children = folder.children;
            }
            children.push({ name: parts[parts.length - 1], path: parts.join('/'), index });
        });
        for (const entries of [roots, ...Array.from(folders.values(), folder => folder.children)]) {
            entries.sort((a, b) => Number(!!b.children) - Number(!!a.children) || a.name.localeCompare(b.name));
        }
        return { roots, selected, paths: relative.map(parts => parts.join('/')), query: '', view: { entries: roots } };
    }

    export function filter(tree: ReturnType<typeof create>, selectedPath: string) {
        const query = tree.query.trim().replace(/\\/g, '/').toLowerCase();
        function visit(nodes: SourceNode[]): SourceNode[] {
            const matches: SourceNode[] = [];
            for (const node of nodes) {
                if (node.children) {
                    const children = visit(node.children);
                    if (children.length) {
                        const expanded = !!query || selectedPath.startsWith(node.path + '/');
                        matches.push({ ...node, expanded, children });
                    }
                } else if (node.path.toLowerCase().includes(query)) {
                    matches.push(node);
                }
            }
            return matches;
        }
        tree.view = { entries: visit(tree.roots) };
    }
}
