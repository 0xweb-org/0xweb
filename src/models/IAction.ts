export interface IActionGroup {
    kind: 'group';
    id: string;
    description: string;
    standard: string;
    actions: IAction[];
}

export interface IAction {
    id: string;
    name: string;
    description: string;
    requires: string[];
    excludes?: string[];
    transactions: ActionCall[];
    preview?: ActionPreview[];
}

export interface ActionPreview extends ActionCall {
    label: string;
    format?: { decimals: number | string | ActionCall };
}

export interface ActionCall {
    abi: string;
    to: ActionValue;
    args?: Record<string, ActionValue>;
    ref?: string;
}

export interface ActionInput {
    input: string;
    defaultValue?: string;
    type: string;
    decimals?: number | ActionCall;
    ref: string;
}

export type ActionValue = string | ActionCall | ActionInput;
