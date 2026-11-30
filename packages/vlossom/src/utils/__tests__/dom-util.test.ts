import { describe, it, expect, vi, afterEach } from 'vitest';
import { domUtil } from './../dom-util';

describe('dom-util', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('브라우저 환경이면 isBrowser가 true를 반환한다', () => {
        expect(domUtil.isBrowser()).toBe(true);
    });

    it('documentElement와 body만 viewport로 판정한다', () => {
        const element = document.createElement('div');

        expect(domUtil.isViewport(document.documentElement)).toBe(true);
        expect(domUtil.isViewport(document.body)).toBe(true);
        expect(domUtil.isViewport(element)).toBe(false);
    });

    describe('isScrollableX() / isScrollableY()', () => {
        function createElement(overflow: string, { scroll, client }: { scroll: number; client: number }) {
            const element = document.createElement('div');
            element.style.overflowX = overflow;
            element.style.overflowY = overflow;
            document.body.appendChild(element);
            vi.spyOn(element, 'scrollWidth', 'get').mockReturnValue(scroll);
            vi.spyOn(element, 'clientWidth', 'get').mockReturnValue(client);
            vi.spyOn(element, 'scrollHeight', 'get').mockReturnValue(scroll);
            vi.spyOn(element, 'clientHeight', 'get').mockReturnValue(client);
            return element;
        }

        it('overflow가 scroll이면 콘텐츠 크기와 관계없이 스크롤 가능하다', () => {
            const element = createElement('scroll', { scroll: 10, client: 100 });

            expect(domUtil.isScrollableX(element)).toBe(true);
            expect(domUtil.isScrollableY(element)).toBe(true);
        });

        it('overflow가 auto이면 콘텐츠가 넘칠 때만 스크롤 가능하다', () => {
            const overflowing = createElement('auto', { scroll: 200, client: 100 });
            const fitting = createElement('auto', { scroll: 100, client: 100 });

            expect(domUtil.isScrollableX(overflowing)).toBe(true);
            expect(domUtil.isScrollableY(overflowing)).toBe(true);
            expect(domUtil.isScrollableX(fitting)).toBe(false);
            expect(domUtil.isScrollableY(fitting)).toBe(false);
        });

        it('overflow가 hidden/visible이면 스크롤할 수 없다', () => {
            const element = createElement('hidden', { scroll: 200, client: 100 });

            expect(domUtil.isScrollableX(element)).toBe(false);
            expect(domUtil.isScrollableY(element)).toBe(false);
        });
    });
});
