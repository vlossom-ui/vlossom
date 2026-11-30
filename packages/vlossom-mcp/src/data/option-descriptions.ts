/**
 * Descriptions for `createVlossom()` options. Option names, types, and
 * optionality come from `interface VlossomOptions` at the resolved ref; this
 * map only adds the one-line explanation agents need.
 */
export const OPTION_DESCRIPTIONS: Record<string, string> = {
    components:
        'Required component registry. Pass VlossomComponents to register every component, or a partial map for tree shaking.',
    colorScheme: "Default color scheme globally or per component, e.g. { default: 'blue', VsButton: 'red' }.",
    styleSet:
        "Named StyleSets referenced with style-set=\"name\", e.g. { compact: { VsButton: { padding: '0.5rem', $content: { gap: '0.25rem' } } } }.",
    theme: "Initial theme, 'light' or 'dark'. Toggle at runtime with <vs-theme-button />.",
    radiusRatio: 'Global border radius ratio from 0 to 1.',
    messages: 'Overrides built-in texts (validation, empty states, overlay labels) by message key.',
};
