import { z } from 'zod';

export const versionFields = {
    version: z.string().optional().describe('Installed vlossom version, e.g. 2.3.1'),
    packageJson: z.string().optional().describe('package.json contents; used to detect the vlossom version'),
};

export const READ_ONLY = {
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: true,
} as const;
