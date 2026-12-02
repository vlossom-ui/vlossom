const GITHUB_REPO = 'vlossom-ui/vlossom';
const GITHUB_API_BASE_URL = `https://api.github.com/repos/${GITHUB_REPO}`;
const GITHUB_RAW_BASE_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}`;
const NPM_DIST_TAGS_URL = 'https://registry.npmjs.org/-/package/vlossom/dist-tags';

function getGitHubToken(): string | undefined {
    return process.env['VLOSSOM_GITHUB_TOKEN'] || undefined;
}

function getGitHubHeaders(extra?: Record<string, string>): HeadersInit {
    const token = getGitHubToken();
    return {
        'User-Agent': 'vlossom-mcp',
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...extra,
    };
}

function getReadErrorMessage(status: number): string {
    if (status === 401) return 'GitHub authentication failed while reading repository data.';
    if (status === 403) return 'GitHub API rate limit or permissions blocked repository data access.';
    if (status === 404) return 'GitHub repository content was not found.';
    if (status === 429) return 'GitHub API rate limit exceeded. Please wait and try again.';
    if (status >= 500) return 'GitHub API is temporarily unavailable. Please try again later.';
    return 'GitHub repository data request failed.';
}

export async function fetchGitHubJson<T>(path: string): Promise<T> {
    const response = await fetch(`${GITHUB_API_BASE_URL}${path}`, {
        headers: getGitHubHeaders(),
    });

    if (!response.ok) {
        throw new Error(getReadErrorMessage(response.status));
    }

    return (await response.json()) as T;
}

export interface GitHubTreeEntry {
    path: string;
    type: 'blob' | 'tree' | 'commit';
}

/** Lists every file under `path` at `ref` with a single (rate-limited) API call. */
export async function fetchGitHubTree(path: string, ref: string): Promise<GitHubTreeEntry[]> {
    const treeish = encodeURIComponent(`${ref}:${path.replace(/^\/+|\/+$/g, '')}`);
    const data = await fetchGitHubJson<{ tree: GitHubTreeEntry[] }>(`/git/trees/${treeish}?recursive=1`);
    return data.tree;
}

export function getRawGitHubUrl(path: string, ref = 'main'): string {
    return `${GITHUB_RAW_BASE_URL}/${encodeURIComponent(ref)}/${path.replace(/^\/+/, '')}`;
}

export async function fetchGitHubRawText(path: string, ref?: string): Promise<string> {
    const url = getRawGitHubUrl(path, ref);
    const response = await fetch(url, {
        headers: getGitHubHeaders({ Accept: 'text/plain' }),
    });

    if (!response.ok) {
        throw new Error(getReadErrorMessage(response.status));
    }

    return response.text();
}

export async function fetchNpmDistTags(): Promise<Record<string, string>> {
    const response = await fetch(NPM_DIST_TAGS_URL, { headers: { 'User-Agent': 'vlossom-mcp' } });
    if (!response.ok) throw new Error('npm registry dist-tags request failed.');
    return (await response.json()) as Record<string, string>;
}
