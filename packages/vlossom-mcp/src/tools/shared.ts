import { z } from 'zod';

export const versionFields = {
    version: z.string().optional().describe('Installed vlossom version, e.g. 2.3.1'),
    packageJson: z.string().optional().describe('package.json contents; used to detect the vlossom version range'),
    lockfile: z
        .string()
        .optional()
        .describe(
            'pnpm-lock.yaml, package-lock.json, npm-shrinkwrap.json, or yarn.lock contents; pass this for the exact installed vlossom version instead of the range in packageJson',
        ),
};

export const READ_ONLY = {
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: true,
} as const;
