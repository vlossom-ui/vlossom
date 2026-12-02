import type { NextActionItem } from '../types/next-action';

export type SearchTarget = 'component' | 'directive' | 'composable' | 'token' | 'option' | 'changelog' | 'rule' | 'all';

export type SearchIntent = 'lookup' | 'build-ui' | 'style' | 'setup' | 'migration' | 'validate';

export type ReferenceType =
    | 'component'
    | 'directive'
    | 'composable'
    | 'token'
    | 'option'
    | 'changelog'
    | 'rule'
    | 'recipe';

export type ReferenceInclude = 'api' | 'props' | 'slots' | 'events' | 'methods' | 'styleSet' | 'examples' | 'source';

export interface SearchableResult {
    type: Exclude<SearchTarget, 'all'>;
    id: string;
    description?: string;
    category?: string;
    /** Present only when the entry is unavailable in the detected version. */
    versionSupport?: VersionSupport;
}

export interface CoverageEntry {
    requirement: string;
    covered: boolean;
    components: string[];
}

export interface FacadeResultBase {
    status: 'ok' | 'empty' | 'ambiguous' | 'error' | 'skipped';
    next_actions: NextActionItem[];
    versionContext?: VersionContext;
}

export type VersionContextSource = 'input' | 'lockfile' | 'packageJson' | 'unknown';

export interface VersionContext {
    source: VersionContextSource;
    requestedVersion?: string;
    packageVersionRange?: string;
    detectedVersion?: string;
    resolvedRef?: string;
    fallbackRef?: string;
    /** Latest stable Vlossom on npm; set for setup and migration flows. */
    latestStable?: string;
    warnings: string[];
}

export interface VersionSupport {
    status: 'supported' | 'unsupported' | 'unknown';
    minimumVersion?: string;
    message?: string;
}

export interface DirectiveOption {
    binding: string;
    type: string;
    default: string;
    description: string;
}

export interface DirectiveMeta {
    name: string;
    kebabName: string;
    description: string;
    availableVersion: string;
    options: DirectiveOption[];
    example: string;
}

export interface ComposableArg {
    name: string;
    type: string;
    default: string;
    required: boolean;
    description: string;
}

export interface ComposableMeta {
    name: string;
    dirName: string;
    description: string;
    availableVersion: string;
    isPublic: boolean;
    args: ComposableArg[];
    returns: Array<{ name: string; type: string; description: string }>;
    example: string;
}

export interface CssToken {
    name: string;
    defaultValue: string;
    darkValue?: string;
    category: string;
}

export interface ChangelogEntryRaw {
    version: string;
    date: string;
    prerelease: boolean;
    breaking: string[];
    features: string[];
    fixes: string[];
    /** Raw release body, kept only when no section could be parsed. */
    notes?: string;
}

export interface ChangelogData {
    latestStable: string | null;
    latestPrerelease: string | null;
    entries: ChangelogEntryRaw[];
}

export interface VlossomOptionMeta {
    name: string;
    type: string;
    required: boolean;
    description: string;
}

export interface VlossomPluginMeta {
    name: string;
    property: string;
    description: string;
    availableVersion: string;
    methods: Array<{ name: string; description: string }>;
    example: string;
}
