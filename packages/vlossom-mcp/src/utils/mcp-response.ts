/**
 * Tool result with compact JSON text plus the same object as structuredContent.
 * Undefined fields are dropped by JSON serialization, so both stay minimal.
 */
export function toolResult<T extends object>(data: T) {
    const text = JSON.stringify(data);
    return {
        content: [{ type: 'text' as const, text }],
        structuredContent: JSON.parse(text) as Record<string, unknown>,
    };
}
