import type { TAbiItem } from '@dequanto/types/TAbi';
import type { IAction } from './IAction';

export interface AppReadView {
    kind: 'read';
    title: string;
    abi: string;
    format?: 'duration';
}

export interface EventPipe {
    id: string;
    events?: string[];
    groupBy: string;
    pipes?: EventPipe[];
    reduce?: string;
    filter?: Record<string, string>;
}

export interface AppEventStream {
    id: string;
    kind: 'events';
    from: 'creation';
    pipes: (EventPipe & { events: string[] })[];
}

export interface AppListView {
    kind: 'list';
    title: string;
    source: string;
    enrich?: {
        abi: string;
        args: string[];
        as: string;
        skipZero?: boolean;
    }[];
    rowAction?: {
        id: string;
        label: string;
        inputs: Record<string, string>;
    };
}

export interface IContractApp<T = IAction> {
    id: string;
    name: string;
    description: string;
    defaultAbi?: string | TAbiItem[];
    requires: string[];
    actions: T[];
    streams: AppEventStream[];
    views: (AppReadView | AppListView)[];
}
