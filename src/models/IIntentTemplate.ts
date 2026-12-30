export interface IIntentTemplateGroup {
    kind: 'group';
    id: string;
    description: string;
    standard: string;
    templates: IIntentTemplate[];
}

export interface IIntentTemplate {
    id: string;
    name: string;
    description: string;
    requires: string[];
    excludes?: string[];
    transactions: TemplateCall[];
    preview?: TemplatePreview[];
}

export interface TemplatePreview extends TemplateCall {
    label: string;
    format?: { decimals: number | string | TemplateCall };
}

export interface TemplateCall {
    abi: string;
    to: TemplateValue;
    args?: Record<string, TemplateValue>;
    ref?: string;
}

export interface TemplateInput {
    input: string;
    defaultValue?: string;
    type: string;
    decimals?: number | TemplateCall;
    ref: string;
}

export type TemplateValue = string | TemplateCall | TemplateInput;
