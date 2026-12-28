import { type App } from '@core/app/App';


export interface ICommand {
    command: string
    example?: string
    description: string[]
    arguments?: {
        description: string
        name?: string
        type?: 'number' | 'string' | 'boolean'
        required?: boolean
        /** Named parameter used when this positional argument is omitted. */
        fallback?: string
        // Use a query parameter instead of a URL path segment in API requests.
        query?: boolean
    }[]
    params?: {
        [definition: string]: {
            // will be parsed from definition (the last one)
            key?: string
            description: string
            required?: boolean
            type?: 'number' | 'string' | 'boolean' | 'address' | 'bigint' | 'hex' | 'object',
            map?: <T>(input: string) => T

            oneOf?: (string | number)[]
            validate?: (any) => any
            default?: any

            // alias
            fallback?: string

            requiredUnless?: string[]
        }
    }
    /** MCP exposure and support for ABI-dependent CLI parameters. */
    mcp?: false | { additionalProperties?: boolean }
    subcommands?: ICommand[]
    /** Normalize raw CLI input before required parameters and chain initialization. */
    prepare?: (args: string[], params: Record<string, any>) => void | Promise<void>
    process: (args: any[], params?, app?: App, command?: ICommand, signal?: AbortSignal) => Promise<void | any>

    api?: Partial<Pick<ICommand, 'description' | 'arguments' | 'params' | 'prepare'>> & {
        method?: 'get' | 'post'
        process?: (args: any[], params?, app?: App, command?: ICommand) => Promise<any>
    }
}

export abstract class Command implements ICommand {
    command: string;
    description: string[];
    arguments?: { description: string; type?: 'string' | 'number' | 'boolean'; required?: boolean; }[];
    params?: {
        [definition: string]: {
            // will be parsed from definition (the last one)
            key?: string; description: string; required?: boolean; type?: NonNullable<ICommand['params']>[string]['type'];
        };
    };
    subcommands?: ICommand[];
    process: (args: any[], params?: any, app?: App) => Promise<void | any>;
}
