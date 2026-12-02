export interface VlossomValidationIssue {
    ruleId: string;
    severity: 'error' | 'warning';
    message: string;
    suggestion?: string;
    line?: number;
}

export type VlossomFirstMode = 'strict' | 'prefer' | 'off';

export function issue(
    ruleId: string,
    severity: VlossomValidationIssue['severity'],
    message: string,
    suggestion?: string,
    line?: number,
): VlossomValidationIssue {
    return { ruleId, severity, message, suggestion, line };
}

export function lineNumber(code: string, index: number): number {
    return code.slice(0, index).split('\n').length;
}

export function buildSummary(issues: VlossomValidationIssue[]): string {
    const errors = issues.filter((entry) => entry.severity === 'error').length;
    const warnings = issues.length - errors;
    if (issues.length === 0) return 'No Vlossom metadata issues found.';
    const parts: string[] = [];
    if (errors > 0) parts.push(`${errors} error${errors > 1 ? 's' : ''}`);
    if (warnings > 0) parts.push(`${warnings} warning${warnings > 1 ? 's' : ''}`);
    return parts.join(', ');
}
