import type { VersionContext } from '../types';
import { issue, type VlossomFirstMode, type VlossomValidationIssue } from './issue';
import { THIRD_PARTY_UI_PACKAGES, validateVlossomFirst } from './vlossom-first-validator';

export interface ProjectFile {
    path: string;
    content: string;
}

export interface ProjectSetupValidationInput {
    packageJson?: string;
    files?: ProjectFile[];
    vlossomFirst: VlossomFirstMode;
    versionContext: VersionContext;
}

function validatePackageJson(packageJson: string | undefined, mode: VlossomFirstMode): VlossomValidationIssue[] {
    if (!packageJson) return [];
    let deps: Record<string, string>;
    try {
        const pkg = JSON.parse(packageJson) as {
            dependencies?: Record<string, string>;
            devDependencies?: Record<string, string>;
        };
        deps = { ...pkg.dependencies, ...pkg.devDependencies };
    } catch {
        return [
            issue('PROJECT_SETUP', 'error', 'packageJson could not be parsed.', 'Pass valid package.json contents.'),
        ];
    }

    const issues: VlossomValidationIssue[] = [];
    if (!deps['vlossom'])
        issues.push(issue('PROJECT_SETUP', 'error', 'package.json does not include vlossom.', 'Install vlossom.'));
    if (!deps['vue'])
        issues.push(
            issue('PROJECT_SETUP', 'error', 'package.json does not include vue.', 'Vlossom requires Vue 3.5+.'),
        );

    const thirdParty = THIRD_PARTY_UI_PACKAGES.filter((pkg) => deps[pkg]);
    if (thirdParty.length && mode !== 'off') {
        issues.push(
            issue(
                'PREFER_VLOSSOM_COMPONENT',
                mode === 'strict' ? 'error' : 'warning',
                `Third-party UI libraries detected: ${thirdParty.join(', ')}.`,
                'Migrate UI patterns covered by Vlossom to Vlossom components.',
            ),
        );
    }
    return issues;
}

function validateSetupFile(files: ProjectFile[]): VlossomValidationIssue[] {
    const file =
        files.find((entry) => /createVlossom/.test(entry.content)) ??
        files.find((entry) => /(^|[/\\])(main|vlossom)\.(ts|js|mjs)$/.test(entry.path));
    if (!file) {
        return [
            issue(
                'PROJECT_SETUP',
                'error',
                'No Vlossom setup file was provided.',
                'Pass src/main.ts (or the file that calls createVlossom).',
            ),
        ];
    }

    const issues: VlossomValidationIssue[] = [];
    const code = file.content;
    if (!/createVlossom\s*\(/.test(code)) {
        issues.push(
            issue(
                'PROJECT_SETUP',
                'error',
                `${file.path} does not call createVlossom().`,
                'app.use(createVlossom({ components: VlossomComponents })).',
            ),
        );
    } else if (!/components\s*[:,}]/.test(code)) {
        issues.push(
            issue(
                'PROJECT_SETUP',
                'error',
                'createVlossom() is missing the required components option.',
                'Use createVlossom({ components: VlossomComponents }).',
            ),
        );
    }
    const allStyles = files.some((entry) => /['"]vlossom\/styles['"]/.test(entry.content));
    if (!allStyles) {
        issues.push(
            issue(
                'PROJECT_SETUP',
                'error',
                'Vlossom styles are not imported.',
                "Add import 'vlossom/styles' in the app entry.",
            ),
        );
    }
    return issues;
}

export async function validateProjectSetup(input: ProjectSetupValidationInput): Promise<VlossomValidationIssue[]> {
    const files = input.files ?? [];
    const fileIssues = await Promise.all(
        files.map(async (file) =>
            (await validateVlossomFirst(file.content, input.vlossomFirst, input.versionContext)).map((entry) => ({
                ...entry,
                message: `${file.path}: ${entry.message}`,
            })),
        ),
    );
    return [
        ...validatePackageJson(input.packageJson, input.vlossomFirst),
        ...(files.length ? validateSetupFile(files) : []),
        ...fileIssues.flat(),
    ];
}
