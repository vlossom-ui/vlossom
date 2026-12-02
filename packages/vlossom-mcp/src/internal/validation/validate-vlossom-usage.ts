import { getLatestStableVersion, resolveGitHubVersionContext } from '../../services/github-registry-service';
import type { FacadeResultBase } from '../types';
import { compactVersionContext, resolveVersionContext, withLatestStable } from '../version/version-service';
import { buildSummary, type VlossomValidationIssue } from './issue';
import { validateProjectSetup, type ProjectFile } from './project-setup-validator';
import { validateSfc } from './sfc-validator';
import { validateStyleSet } from './style-set-validator';

export type ValidateKind = 'sfc' | 'snippet' | 'style-set' | 'project-setup';

export interface ValidateVlossomUsageInput {
    kind: ValidateKind;
    code?: string;
    packageJson?: string;
    lockfile?: string;
    files?: ProjectFile[];
    context?: {
        version?: string;
        components?: string[];
        vlossomFirst?: 'strict' | 'prefer' | 'off';
    };
}

export interface ValidateVlossomUsageResult extends FacadeResultBase {
    kind: ValidateKind;
    valid: boolean;
    summary: string;
    issues: VlossomValidationIssue[];
}

/** Drops undefined issue fields so each issue costs only what it says. */
function compactIssues(issues: VlossomValidationIssue[]): VlossomValidationIssue[] {
    return issues.map((entry) => JSON.parse(JSON.stringify(entry)) as VlossomValidationIssue);
}

export async function validateVlossomUsage(input: ValidateVlossomUsageInput): Promise<ValidateVlossomUsageResult> {
    const vlossomFirst = input.context?.vlossomFirst ?? 'strict';
    const unresolvedVersionContext = resolveVersionContext({
        version: input.context?.version,
        packageJson: input.packageJson,
        lockfile: input.lockfile,
    });
    const isSetup = input.kind === 'project-setup';

    if (isSetup ? !input.packageJson && !input.files?.length : !input.code?.trim()) {
        return {
            status: 'skipped',
            kind: input.kind,
            valid: false,
            summary: isSetup ? 'Pass packageJson and/or files to validate project setup.' : 'No code was provided.',
            issues: [],
            next_actions: [{ tool: 'scaffold_vlossom_code', reason: 'create a Vlossom starting point to validate' }],
        };
    }

    try {
        let versionContext = await resolveGitHubVersionContext(unresolvedVersionContext);
        if (isSetup) versionContext = withLatestStable(versionContext, await getLatestStableVersion());

        const code = input.code ?? '';
        const issues = isSetup
            ? await validateProjectSetup({
                  packageJson: input.packageJson,
                  files: input.files,
                  vlossomFirst,
                  versionContext,
              })
            : input.kind === 'style-set'
              ? await validateStyleSet(code, { components: input.context?.components, versionContext })
              : await validateSfc(code, { vlossomFirst, versionContext });
        const valid = issues.every((entry) => entry.severity !== 'error');

        return {
            status: valid ? 'ok' : 'error',
            kind: input.kind,
            valid,
            summary: buildSummary(issues),
            issues: compactIssues(issues),
            versionContext: compactVersionContext(versionContext),
            next_actions: valid
                ? []
                : [
                      {
                          tool: 'get_vlossom_reference',
                          reason: 'read the exact API for the reported components, then fix and revalidate',
                      },
                  ],
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'GitHub repository data could not be loaded.';
        return {
            status: 'error',
            kind: input.kind,
            valid: false,
            summary: `Validation could not load Vlossom metadata: ${message}`,
            issues: [],
            versionContext: compactVersionContext(unresolvedVersionContext),
            next_actions: [{ tool: 'validate_vlossom_usage', reason: 'retry when GitHub is reachable' }],
        };
    }
}
