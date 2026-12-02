/** First sentence of a description, for index listings. */
export function brief(text: string | undefined): string | undefined {
    if (!text) return undefined;
    const sentence = text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;
    return sentence.length > 140 ? `${sentence.slice(0, 137)}...` : sentence;
}
