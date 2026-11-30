import { fetchGitHubJson } from './github-client';
import type { ChangelogData, ChangelogEntryRaw } from '../internal/types';
import { compareVersions } from '../internal/version/version-service';

interface GitHubRelease {
    tag_name: string;
    draft: boolean;
    prerelease: boolean;
    published_at: string | null;
    body: string | null;
}

// Releases for other monorepo packages (e.g. vlossom-mcp-v*) share the repo.
const VLOSSOM_TAG = /^(?:vlossom-)?v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;

let changelogPromise: Promise<ChangelogData> | undefined;

/** Drops markdown links and commit hashes so items stay readable at a fraction of the tokens. */
function compactItem(item: string): string {
    return item
        .replace(/\(\[([0-9a-f]{7,40})\]\([^)]*\)\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/&gt;/g, '>')
        .replace(/&lt;/g, '<')
        .replace(/\s{2,}/g, ' ')
        .trim();
}

function parseReleaseBody(body: string | null): Pick<ChangelogEntryRaw, 'breaking' | 'features' | 'fixes'> {
    const breaking: string[] = [];
    const features: string[] = [];
    const fixes: string[] = [];
    if (!body) return { breaking, features, fixes };

    let section: 'breaking' | 'features' | 'fixes' | null = null;
    for (const rawLine of body.split('\n')) {
        const line = rawLine.trim();
        const lower = line.toLowerCase();

        if (/^#+\s/.test(line)) {
            if (lower.includes('break') || lower.includes('migration')) section = 'breaking';
            else if (lower.includes('feat') || lower.includes('new') || lower.includes('add')) section = 'features';
            else if (lower.includes('fix') || lower.includes('bug') || lower.includes('patch')) section = 'fixes';
            else section = null;
            continue;
        }

        if (!/^[-*]\s/.test(line)) continue;
        const item = compactItem(line.replace(/^[-*]\s*/, ''));
        if (!item) continue;

        if (section === 'breaking') breaking.push(item);
        else if (section === 'features') features.push(item);
        else if (section === 'fixes') fixes.push(item);
    }

    return { breaking, features, fixes };
}

export function parseReleases(releases: GitHubRelease[]): ChangelogData {
    const entries = releases
        .filter((release) => !release.draft && VLOSSOM_TAG.test(release.tag_name))
        .map((release) => {
            const parsed = parseReleaseBody(release.body);
            const empty = parsed.breaking.length + parsed.features.length + parsed.fixes.length === 0;
            return {
                version: release.tag_name.match(VLOSSOM_TAG)?.[1] ?? release.tag_name,
                date: release.published_at?.slice(0, 10) ?? '',
                prerelease: release.prerelease,
                ...parsed,
                notes: empty ? release.body?.trim().slice(0, 500) || undefined : undefined,
            } satisfies ChangelogEntryRaw;
        })
        .sort((a, b) => compareVersions(b.version, a.version) ?? 0);

    return {
        latestStable: entries.find((entry) => !entry.prerelease)?.version ?? null,
        latestPrerelease: entries.find((entry) => entry.prerelease)?.version ?? null,
        entries,
    };
}

export function fetchChangelog(): Promise<ChangelogData> {
    changelogPromise ??= fetchGitHubJson<GitHubRelease[]>('/releases?per_page=100')
        .then(parseReleases)
        .catch((error: unknown) => {
            changelogPromise = undefined;
            throw error;
        });
    return changelogPromise;
}
