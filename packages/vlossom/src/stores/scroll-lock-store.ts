import { domUtil, deviceUtil } from '@/utils';

interface ScrollLockState {
    overflow: string;
    paddingRight: string;
    paddingBottom: string;
}

interface ScrollLockEntry {
    owners: Set<string>;
    original: ScrollLockState;
}

export class ScrollLockStore {
    private _locks: Map<HTMLElement, ScrollLockEntry> = new Map();

    public lock(ownerId: string, element: HTMLElement): void {
        const entry = this._locks.get(element);
        if (entry) {
            entry.owners.add(ownerId);
            return;
        }

        const created: ScrollLockEntry = {
            owners: new Set([ownerId]),
            original: this._capture(element),
        };
        this._locks.set(element, created);
        this._apply(element);
    }

    public unlock(ownerId: string, element: HTMLElement): void {
        const entry = this._locks.get(element);
        if (!entry) {
            return;
        }

        entry.owners.delete(ownerId);
        if (entry.owners.size > 0) {
            return;
        }

        this._locks.delete(element);
        this._restore(element, entry.original);
    }

    public clear(): void {
        this._locks.forEach((entry, element) => this._restore(element, entry.original));
        this._locks.clear();
    }

    private _capture(element: HTMLElement): ScrollLockState {
        return {
            overflow: element.style.overflow,
            paddingRight: element.style.paddingRight,
            paddingBottom: element.style.paddingBottom,
        };
    }

    // overflow: hidden으로 사라지는 스크롤바 폭만큼 기존 padding에 더해, 잠금 중에도 콘텐츠가 밀리지 않게 한다
    private _apply(element: HTMLElement): void {
        const isViewport = domUtil.isViewport(element);
        const style = getComputedStyle(element);
        const px = (value: string) => parseFloat(value) || 0;
        const scrollbarWidth = isViewport
            ? window.innerWidth - document.documentElement.clientWidth
            : element.offsetWidth - element.clientWidth - px(style.borderLeftWidth) - px(style.borderRightWidth);
        const scrollbarHeight = isViewport
            ? window.innerHeight - document.documentElement.clientHeight
            : element.offsetHeight - element.clientHeight - px(style.borderTopWidth) - px(style.borderBottomWidth);
        const paddingRight = px(style.paddingRight);
        const paddingBottom = px(style.paddingBottom);

        element.style.overflow = 'hidden';

        if (domUtil.isBrowser() && deviceUtil.isTouchDevice()) {
            return;
        }
        if (scrollbarWidth > 0) {
            element.style.paddingRight = `${paddingRight + scrollbarWidth}px`;
        }
        if (scrollbarHeight > 0) {
            element.style.paddingBottom = `${paddingBottom + scrollbarHeight}px`;
        }
    }

    private _restore(element: HTMLElement, original: ScrollLockState): void {
        element.style.overflow = original.overflow;
        element.style.paddingRight = original.paddingRight;
        element.style.paddingBottom = original.paddingBottom;
    }
}
