import {
    getComponentIndex,
    getLatestStableVersion,
    loadComposables,
    loadCssTokens,
    loadDirectives,
    loadVlossomOptionKeys,
    resolveGitHubVersionContext,
} from '../../services/github-registry-service';
import { fetchChangelog } from '../../services/github-reference-service';
import { OPTION_DESCRIPTIONS } from '../../data/option-descriptions';
import type {
    CoverageEntry,
    FacadeResultBase,
    SearchIntent,
    SearchTarget,
    SearchableResult,
    VersionContext,
} from '../types';
import {
    compactVersionContext,
    resolveVersionContext,
    unsupportedOnly,
    withLatestStable,
} from '../version/version-service';
import { resolveCoverage } from './coverage-resolver';
import { expandQuery, extractKeywords } from '../utils/synonym-expander';
import { getRuleRegistry } from '../validation/rule-registry';
import { RECIPES } from '../../data/recipes';
import { brief } from '../utils/brief';

export interface SearchVlossomInput {
    query?: string;
    target?: SearchTarget;
    intent?: SearchIntent;
    limit?: number;
    version?: string;
    packageJson?: string;
    lockfile?: string;
}

export interface SearchChoice {
    target: Exclude<SearchTarget, 'all'>;
    count: number;
    sample: string[];
}

export interface SearchVlossomResult extends FacadeResultBase {
    query?: string;
    target: SearchTarget;
    intent: SearchIntent;
    total: number;
    results: SearchableResult[];
    error?: string;
    coverage?: CoverageEntry[];
    choices?: SearchChoice[];
    /** intent:'build-ui' only: curated multi-component patterns matching the query. */
    recipes?: Array<{ id: string; title: string; components: string[] }>;
}

function matchRecipes(query: string): Array<{ id: string; title: string; components: string[] }> | undefined {
    const text = query.toLowerCase();
    const matches = RECIPES.filter((recipe) => recipe.keywords.some((keyword) => text.includes(keyword)));
    return matches.length
        ? matches.map(({ id, title, components }) => ({ id, title, components }))
        : undefined;
}

type SingleTarget = Exclude<SearchTarget, 'all'>;

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 60;

function clampLimit(limit: number | undefined): number {
    if (!limit) return DEFAULT_LIMIT;
    return Math.min(Math.max(limit, 1), MAX_LIMIT);
}

function searchTerms(query: string): string[] {
    return [...new Set([...expandQuery(query), ...extractKeywords(query)])];
}

function scoreText(value: string | undefined, terms: string[], weight = 1): number {
    if (!value) return 0;
    const text = value.toLowerCase();
    return terms.reduce((score, term) => {
        if (text === term) return score + 100 * weight;
        if (text.includes(term)) return score + 35 * weight;
        return score;
    }, 0);
}

function rank<T>(items: T[], query: string, limit: number, score: (item: T, terms: string[]) => number): T[] {
    if (!query) return items.slice(0, limit);
    const terms = searchTerms(query);
    return items
        .map((item) => ({ item, score: score(item, terms) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((entry) => entry.item);
}

async function searchByTarget(
    target: SingleTarget,
    query: string,
    limit: number,
    versionContext: VersionContext,
): Promise<SearchableResult[]> {
    switch (target) {
        case 'component':
            return rank(
                await getComponentIndex(versionContext),
                query,
                limit,
                (entry, terms) =>
                    scoreText(entry.name, terms, 2) +
                    scoreText(entry.kebabName, terms, 2) +
                    scoreText(entry.description, terms) +
                    scoreText(entry.category, terms),
            ).map((entry) => ({
                type: 'component',
                id: entry.name,
                description: entry.description,
                category: entry.category,
            }));
        case 'directive':
            return rank(
                await loadDirectives(versionContext),
                query,
                limit,
                (entry, terms) => scoreText(entry.name, terms, 2) + scoreText(entry.description, terms),
            ).map((entry) => ({
                type: 'directive',
                id: entry.name,
                description: brief(entry.description),
                versionSupport: unsupportedOnly(entry.availableVersion, versionContext),
            }));
        case 'composable':
            return rank(
                (await loadComposables(versionContext)).filter((entry) => entry.isPublic),
                query,
                limit,
                (entry, terms) =>
                    scoreText(entry.name, terms, 2) +
                    scoreText(entry.dirName, terms) +
                    scoreText(entry.description, terms),
            ).map((entry) => ({
                type: 'composable',
                id: entry.name,
                description: brief(entry.description),
                versionSupport: unsupportedOnly(entry.availableVersion, versionContext),
            }));
        case 'token':
            return rank(
                await loadCssTokens(versionContext),
                query,
                limit,
                (entry, terms) => scoreText(entry.name, terms, 2) + scoreText(entry.category, terms),
            ).map((entry) => ({
                type: 'token',
                id: entry.name,
                description: entry.defaultValue,
                category: entry.category,
            }));
        case 'option':
            return rank(
                await loadVlossomOptionKeys(versionContext),
                query,
                limit,
                (entry, terms) => scoreText(entry.name, terms, 2) + scoreText(OPTION_DESCRIPTIONS[entry.name], terms),
            ).map((entry) => ({ type: 'option', id: entry.name, description: OPTION_DESCRIPTIONS[entry.name] }));
        case 'changelog':
            return rank(
                (await fetchChangelog()).entries,
                query,
                limit,
                (entry, terms) =>
                    scoreText(entry.version, terms, 2) +
                    scoreText(
                        [...entry.breaking, ...entry.features, ...entry.fixes, entry.notes ?? ''].join(' '),
                        terms,
                    ),
            ).map((entry) => ({ type: 'changelog', id: entry.version, description: entry.date }));
        case 'rule':
            return rank(
                getRuleRegistry(),
                query,
                limit,
                (entry, terms) => scoreText(entry.id, terms, 2) + scoreText(entry.rule, terms),
            ).map((entry) => ({ type: 'rule', id: entry.id, description: entry.rule }));
    }
}

/** Drops the per-result `type` when the whole response has a single target. */
function stripType(results: SearchableResult[]): SearchableResult[] {
    return results.map(({ type: _type, ...rest }) => rest as SearchableResult);
}

export async function searchVlossom(input: SearchVlossomInput): Promise<SearchVlossomResult> {
    const query = (input.query ?? '').trim();
    const target = input.target ?? 'component';
    const intent = input.intent ?? 'lookup';
    const limit = clampLimit(input.limit);
    const unresolvedVersionContext = resolveVersionContext({
        version: input.version,
        packageJson: input.packageJson,
        lockfile: input.lockfile,
    });

    try {
        let versionContext = await resolveGitHubVersionContext(unresolvedVersionContext);
        if (intent === 'migration' || intent === 'setup') {
            versionContext = withLatestStable(versionContext, await getLatestStableVersion());
        }
        const coverage = intent === 'build-ui' && query ? await resolveCoverage(query, versionContext) : undefined;
        const recipes = intent === 'build-ui' && query ? matchRecipes(query) : undefined;
        const base = {
            query: query || undefined,
            target,
            intent,
            coverage,
            recipes,
            versionContext: compactVersionContext(versionContext),
        };

        if (target !== 'all') {
            const results = await searchByTarget(target, query, limit, versionContext);
            const found = results.length > 0 || Boolean(coverage?.length);
            return {
                ...base,
                status: found ? 'ok' : 'empty',
                total: results.length,
                results: stripType(results),
                next_actions: found
                    ? [
                          {
                              tool: 'get_vlossom_reference',
                              reason: 'read the exact API of a returned id before writing code',
                          },
                      ]
                    : [{ tool: 'search_vlossom', reason: "broaden the query or use target:'all'" }],
            };
        }

        const groupedTargets: SingleTarget[] = ['component', 'directive', 'composable', 'token', 'option', 'rule'];
        const grouped = await Promise.all(
            groupedTargets.map(async (groupTarget) => ({
                target: groupTarget,
                results: await searchByTarget(groupTarget, query, limit, versionContext),
            })),
        );
        const nonEmptyGroups = grouped.filter((group) => group.results.length > 0);

        if (query && nonEmptyGroups.length > 1) {
            return {
                ...base,
                status: 'ambiguous',
                total: nonEmptyGroups.reduce((sum, group) => sum + group.results.length, 0),
                results: [],
                choices: nonEmptyGroups.map((group) => ({
                    target: group.target,
                    count: group.results.length,
                    sample: group.results.slice(0, 3).map((result) => result.id),
                })),
                next_actions: [{ tool: 'search_vlossom', reason: 'repeat with one of the returned targets' }],
            };
        }

        const results = nonEmptyGroups.flatMap((group) => group.results).slice(0, limit);
        return {
            ...base,
            status: results.length > 0 || coverage?.length ? 'ok' : 'empty',
            total: results.length,
            results,
            next_actions:
                results.length > 0
                    ? [
                          {
                              tool: 'get_vlossom_reference',
                              reason: 'read the exact API of a returned id before writing code',
                          },
                      ]
                    : [{ tool: 'search_vlossom', reason: 'broaden the query before using non-Vlossom UI' }],
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'GitHub repository data could not be loaded.';
        return {
            status: 'error',
            query: query || undefined,
            target,
            intent,
            total: 0,
            results: [],
            error: message,
            versionContext: compactVersionContext(unresolvedVersionContext),
            next_actions: [{ tool: 'search_vlossom', reason: 'retry when GitHub is reachable' }],
        };
    }
}
