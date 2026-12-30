import { beforeEach, afterEach, vi } from 'vitest';
import { useOptionsStore } from '@/stores';

// 옵션 store는 앱 전역 싱글톤이라 이전 테스트의 설정이 남지 않도록 기본값으로 되돌린다
beforeEach(() => {
    const optionsStore = useOptionsStore();
    optionsStore.setColorScheme({});
    optionsStore.setStyleSet({});
    optionsStore.setTheme('light');
    optionsStore.setRadiusRatio(1);
    optionsStore.resetMessages();
    localStorage.clear();
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
});

// 아래는 jsdom이 구현하지 않는 브라우저 API다
class ObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
        return [];
    }
}

Object.assign(globalThis, {
    ResizeObserver: ObserverStub,
    IntersectionObserver: ObserverStub,
    matchMedia: (query: string) => ({
        matches: false,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
    }),
});

Element.prototype.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();

Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn(async () => {}) },
    configurable: true,
});
