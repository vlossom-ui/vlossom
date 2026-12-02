import type { VersionContext, VersionSupport } from '../types';

export interface VersionContextInput {
    version?: string;
    packageJson?: string;
    lockfile?: string;
}

interface ParsedVersion {
    major: number;
    minor: number;
    patch: number;
    prerelease?: string;
}

function parsePackageJson(packageJson: string | undefined): Record<string, string> {
    if (!packageJson) return {};
    try {
        const pkg = JSON.parse(packageJson) as {
            dependencies?: Record<string, string>;
            devDependencies?: Record<string, string>;
            peerDependencies?: Record<string, string>;
        };
        return {
            ...(pkg.dependencies ?? {}),
            ...(pkg.devDependencies ?? {}),
            ...(pkg.peerDependencies ?? {}),
        };
    } catch {
        return {};
    }
}

export function extractVlossomVersionRange(packageJson: string | undefined): string | undefined {
    return parsePackageJson(packageJson).vlossom;
}

/** Exact installed vlossom version from pnpm-lock.yaml, package-lock.json, npm-shrinkwrap.json, or yarn.lock. */
export function extractVlossomVersionFromLockfile(lockfile: string | undefined): string | undefined {
    const content = lockfile?.trim();
    if (!content) return undefined;

    // pnpm-lock.yaml / yarn.lock package keys, e.g. "vlossom@2.3.1:" or "/vlossom@2.3.1:".
    const keyMatch = content.match(/^\s*['"]?\/?vlossom@(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)['"]?[,:]/m);
    if (keyMatch?.[1]) return keyMatch[1];

    // pnpm-lock.yaml importer entry: "vlossom:\n    specifier: ...\n    version: 2.3.1".
    const importerMatch = content.match(/^\s*vlossom:\s*\n(?:\s+\S.*\n?)*?\s*version:\s*([\d.]+(?:-[0-9A-Za-z.]+)?)/m);
    if (importerMatch?.[1]) return importerMatch[1];

    try {
        const parsed = JSON.parse(content) as {
            packages?: Record<string, { version?: string }>;
            dependencies?: Record<string, { version?: string }>;
        };
        return parsed.packages?.['node_modules/vlossom']?.version ?? parsed.dependencies?.['vlossom']?.version;
    } catch {
        return undefined;
    }
}

export function normalizeVersionRange(value: string | undefined): string | undefined {
    const raw = value?.trim();
    if (!raw) return undefined;
    if (/^(workspace|file|link|portal):/i.test(raw)) return undefined;
    if (/^(latest|next|beta|alpha|\*)$/i.test(raw)) return undefined;

    const match = raw.match(/\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?/);
    return match?.[0];
}

function parseVersion(value: string | undefined): ParsedVersion | undefined {
    const version = normalizeVersionRange(value);
    const match = version?.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/);
    if (!match) return undefined;
    return {
        major: Number(match[1]),
        minor: Number(match[2]),
        patch: Number(match[3]),
        prerelease: match[4],
    };
}

/** Compares semver cores, then treats a prerelease as older than its release. */
export function compareVersions(a: string, b: string): number | undefined {
    const av = parseVersion(a);
    const bv = parseVersion(b);
    if (!av || !bv) return undefined;

    if (av.major !== bv.major) return av.major - bv.major;
    if (av.minor !== bv.minor) return av.minor - bv.minor;
    if (av.patch !== bv.patch) return av.patch - bv.patch;
    if (av.prerelease === bv.prerelease) return 0;
    if (!av.prerelease) return 1;
    if (!bv.prerelease) return -1;
    return av.prerelease.localeCompare(bv.prerelease, undefined, { numeric: true });
}

function compareVersionCores(a: string, b: string): number | undefined {
    const av = parseVersion(a);
    const bv = parseVersion(b);
    if (!av || !bv) return undefined;
    return compareVersions(`${av.major}.${av.minor}.${av.patch}`, `${bv.major}.${bv.minor}.${bv.patch}`);
}

export function resolveVersionContext(input: VersionContextInput = {}): VersionContext {
    const requestedVersion = input.version?.trim() || undefined;
    const lockfileVersion = extractVlossomVersionFromLockfile(input.lockfile);
    const packageVersionRange = extractVlossomVersionRange(input.packageJson);
    const source = requestedVersion ? 'input' : lockfileVersion ? 'lockfile' : packageVersionRange ? 'packageJson' : 'unknown';
    const rawVersion = requestedVersion ?? lockfileVersion ?? packageVersionRange;
    const detectedVersion = normalizeVersionRange(rawVersion);
    const warnings: string[] = [];

    if (!rawVersion) {
        warnings.push(
            'No vlossom version was provided. Pass lockfile (exact), version, or packageJson for version-specific guidance.',
        );
    } else if (!detectedVersion) {
        warnings.push(`Could not resolve a concrete vlossom version from '${rawVersion}'. Version support is unknown.`);
    }

    return {
        source,
        requestedVersion,
        packageVersionRange,
        detectedVersion,
        warnings,
    };
}

/** Adds the latest stable version and an outdated warning for setup and migration flows. */
export function withLatestStable(context: VersionContext, latestStable: string | undefined): VersionContext {
    if (!latestStable) return context;
    const warnings = [...context.warnings];
    const comparison = context.detectedVersion ? compareVersions(context.detectedVersion, latestStable) : undefined;
    if (comparison !== undefined && comparison < 0) {
        warnings.push(
            `The project targets Vlossom v${context.detectedVersion}; the latest stable release is v${latestStable}. Use v${latestStable} for new setup or migration targets.`,
        );
    }
    return { ...context, latestStable, warnings };
}

/** Drops empty fields so every response carries the smallest useful version context. */
export function compactVersionContext(context: VersionContext): VersionContext {
    const compact: VersionContext = { ...context };
    if (compact.requestedVersion === compact.detectedVersion) delete compact.requestedVersion;
    for (const key of Object.keys(compact) as Array<keyof VersionContext>) {
        if (compact[key] === undefined) delete compact[key];
    }
    if (compact.warnings.length === 0) delete (compact as Partial<VersionContext>).warnings;
    return compact;
}

export function getCandidateRefs(version: string | undefined): string[] {
    if (!version) return ['main'];
    return [...new Set([`vlossom-v${version}`, `v${version}`, version, 'main'])];
}

export function getMinimumVersion(availableVersion: string | undefined): string | undefined {
    return normalizeVersionRange(availableVersion);
}

export function getVersionSupport(availableVersion: string | undefined, context: VersionContext): VersionSupport {
    const minimumVersion = getMinimumVersion(availableVersion);
    const requestedVersion = context.detectedVersion;
    if (!requestedVersion || !minimumVersion) return { status: 'unknown', minimumVersion };

    const comparison = compareVersionCores(requestedVersion, minimumVersion);
    if (comparison === undefined) return { status: 'unknown', minimumVersion };
    if (comparison < 0) {
        return {
            status: 'unsupported',
            minimumVersion,
            message: `Requires Vlossom ${availableVersion ?? minimumVersion}, but the project uses v${requestedVersion}. Do not use this API unless upgrading Vlossom.`,
        };
    }
    return { status: 'supported', minimumVersion };
}

/** Returns versionSupport only when it changes what the agent may use. */
export function unsupportedOnly(
    availableVersion: string | undefined,
    context: VersionContext,
): VersionSupport | undefined {
    const support = getVersionSupport(availableVersion, context);
    return support.status === 'unsupported' ? support : undefined;
}
