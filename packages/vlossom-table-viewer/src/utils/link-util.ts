const AUTO_LINK = /^(?:https?:\/\/|ftp:\/\/|mailto:|www\.)\S+$/i;
const SAFE_PROTOCOLS = ['http:', 'https:', 'ftp:', 'mailto:', 'tel:'];

/** 값에 걸 링크 주소. url을 지정하지 않으면 값이 주소일 때만 링크로 만든다. */
export function getLink(value: unknown, url?: string): string | undefined {
    const address = url || (typeof value === 'string' && AUTO_LINK.test(value) ? value : undefined);
    if (!address) {
        return undefined;
    }
    const href = /^www\./i.test(address) ? `https://${address}` : address;
    try {
        // 브라우저와 같은 방식으로 해석해야 공백이나 대소문자로 숨긴 javascript: 주소도 걸러낸다. 두 번째 인자는 상대 경로용이다.
        return SAFE_PROTOCOLS.includes(new URL(href, 'https://localhost').protocol) ? href : undefined;
    } catch {
        return undefined;
    }
}
