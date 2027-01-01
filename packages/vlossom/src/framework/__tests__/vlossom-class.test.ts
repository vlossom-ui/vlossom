import { describe, it, expect, beforeEach, vi } from 'vitest';
import { THEME_KEY, type GlobalColorSchemes, type GlobalStyleSets, type VlossomOptions } from '@/declaration';
import { Vlossom } from './../vlossom-class';

const createDefaultOptions = (): VlossomOptions => ({
    components: {},
});

function mockSystemDark(matches: boolean) {
    vi.stubGlobal('matchMedia', () => ({ matches, addEventListener: () => {} }));
}

describe('Vlossom', () => {
    let vlossom: Vlossom;

    describe('생성자', () => {
        it('기본 옵션으로 생성할 때 기본값을 사용한다', () => {
            // when
            vlossom = new Vlossom(createDefaultOptions());

            // then
            expect(vlossom.colorScheme).toEqual({});
            expect(vlossom.styleSet).toEqual({});
            expect(vlossom.radiusRatio).toBe(1);
        });

        it('옵션을 전달하면 해당 값으로 초기화된다', () => {
            // given
            const options: VlossomOptions = {
                components: {},
                colorScheme: { VsButton: 'red' },
                styleSet: { myStyle: { VsButton: { border: '1px solid red' } } },
                theme: 'dark',
                radiusRatio: 1,
            };

            // when
            vlossom = new Vlossom(options);

            // then
            expect(vlossom.colorScheme).toEqual({ VsButton: 'red' });
            expect(vlossom.styleSet).toEqual({ myStyle: { VsButton: { border: '1px solid red' } } });
            expect(vlossom.theme).toBe('dark');
            expect(vlossom.radiusRatio).toBe(1);
        });
    });

    describe('colorScheme', () => {
        beforeEach(() => {
            vlossom = new Vlossom(createDefaultOptions());
        });

        it('colorScheme을 설정하고 조회할 수 있다', () => {
            // given
            const newColorScheme: GlobalColorSchemes = { VsButton: 'red' };

            // when
            vlossom.colorScheme = newColorScheme;

            // then
            expect(vlossom.colorScheme).toEqual(newColorScheme);
        });
    });

    describe('styleSet', () => {
        beforeEach(() => {
            vlossom = new Vlossom(createDefaultOptions());
        });

        it('styleSet을 설정하고 조회할 수 있다', () => {
            // given
            const newStyleSet: GlobalStyleSets = { myStyle: { VsButton: { border: '1px solid red' } } };

            // when
            vlossom.styleSet = newStyleSet;

            // then
            expect(vlossom.styleSet).toEqual(newStyleSet);
        });
    });

    describe('theme', () => {
        beforeEach(() => {
            vlossom = new Vlossom(createDefaultOptions());
        });

        it('theme을 light로 설정하면 dark 클래스가 제거된다', () => {
            // given
            vlossom.theme = 'dark';

            // when
            vlossom.theme = 'light';

            // then
            expect(vlossom.theme).toBe('light');
            expect(document.documentElement.classList.contains('vs-dark')).toBe(false);
        });

        it('theme을 dark로 설정하면 dark 클래스가 추가된다', () => {
            // when
            vlossom.theme = 'dark';

            // then
            expect(vlossom.theme).toBe('dark');
            expect(document.documentElement.classList.contains('vs-dark')).toBe(true);
        });
    });

    describe('radiusRatio', () => {
        beforeEach(() => {
            vlossom = new Vlossom(createDefaultOptions());
        });

        it('radiusRatio를 설정하고 조회할 수 있다', () => {
            // given
            const newRatio = 1;

            // when
            vlossom.radiusRatio = newRatio;

            // then
            expect(vlossom.radiusRatio).toBe(newRatio);
        });

        it('radiusRatio가 1보다 크면 1로 보정된다', () => {
            // when
            vlossom.radiusRatio = 2;

            // then
            expect(vlossom.radiusRatio).toBe(1);
        });

        it('radiusRatio가 0보다 작으면 0으로 보정된다', () => {
            // when
            vlossom.radiusRatio = -0.5;

            // then
            expect(vlossom.radiusRatio).toBe(0);
        });

        it('radiusRatio가 0과 1 사이면 그대로 유지된다', () => {
            // when
            vlossom.radiusRatio = 0.5;

            // then
            expect(vlossom.radiusRatio).toBe(0.5);
        });

        it('radiusRatio를 설정하면 --vs-radius-ratio CSS 변수가 반영된다', () => {
            // when
            vlossom.radiusRatio = 0.25;

            // then
            expect(document.documentElement.style.getPropertyValue('--vs-radius-ratio')).toBe('0.25');
        });
    });

    describe('toggleTheme()', () => {
        beforeEach(() => {
            vlossom = new Vlossom(createDefaultOptions());
        });

        it('light 테마에서 호출하면 dark 테마로 변경된다', () => {
            // given
            vlossom.theme = 'light';

            // when
            vlossom.toggleTheme();

            // then
            expect(vlossom.theme).toBe('dark');
            expect(localStorage.getItem(THEME_KEY)).toBe('dark');
        });

        it('dark 테마에서 호출하면 light 테마로 변경된다', () => {
            // given
            vlossom.theme = 'dark';

            // when
            vlossom.toggleTheme();

            // then
            expect(vlossom.theme).toBe('light');
            expect(localStorage.getItem(THEME_KEY)).toBe('light');
        });
    });

    describe('초기 테마', () => {
        it('저장된 테마가 dark이면 dark 테마를 사용한다', () => {
            // given
            localStorage.setItem(THEME_KEY, 'dark');

            // when
            vlossom = new Vlossom(createDefaultOptions());

            // then
            expect(vlossom.theme).toBe('dark');
        });

        it('저장된 테마가 없고 시스템이 dark 모드면 dark 테마를 사용한다', () => {
            // given
            mockSystemDark(true);

            // when
            vlossom = new Vlossom(createDefaultOptions());

            // then
            expect(vlossom.theme).toBe('dark');
        });

        it('저장된 테마가 없고 옵션에서 dark를 지정하면 dark 테마를 사용한다', () => {
            // given
            mockSystemDark(false);

            // when
            vlossom = new Vlossom({ ...createDefaultOptions(), theme: 'dark' });

            // then
            expect(vlossom.theme).toBe('dark');
        });

        it('모든 조건이 light를 가리키면 light 테마를 사용한다', () => {
            // given
            mockSystemDark(false);

            // when
            vlossom = new Vlossom({ ...createDefaultOptions(), theme: 'light' });

            // then
            expect(vlossom.theme).toBe('light');
        });

        it('theme 옵션을 light로 지정하면 시스템이 dark 모드여도 light 테마를 사용한다', () => {
            // given
            mockSystemDark(true);

            // when
            vlossom = new Vlossom({ ...createDefaultOptions(), theme: 'light' });

            // then
            expect(vlossom.theme).toBe('light');
        });

        it('초기 테마를 정할 때는 저장하지 않는다', () => {
            // when
            vlossom = new Vlossom({ ...createDefaultOptions(), theme: 'dark' });

            // then
            expect(localStorage.getItem(THEME_KEY)).toBeNull();
        });

        it('저장값과 옵션이 없으면 OS 테마 변경을 따라가고, 테마를 직접 바꾸면 더 이상 따라가지 않는다', () => {
            // given
            let onSystemChange: (event: { matches: boolean }) => void = () => {};
            vi.stubGlobal('matchMedia', () => ({
                matches: false,
                addEventListener: (_: string, listener: typeof onSystemChange) => {
                    onSystemChange = listener;
                },
            }));
            vlossom = new Vlossom(createDefaultOptions());

            // when
            onSystemChange({ matches: true });
            const followed = vlossom.theme;
            vlossom.theme = 'light';
            onSystemChange({ matches: true });

            // then
            expect(followed).toBe('dark');
            expect(vlossom.theme).toBe('light');
            expect(localStorage.getItem(THEME_KEY)).toBe('light');
        });
    });

    describe('messages', () => {
        it('기본값이 문자열인 키에 함수를, 함수인 키에 문자열을 넣어 오버라이드할 수 있다', () => {
            // given
            const messages: VlossomOptions['messages'] = {
                VS_ALERT_OK: () => 'Okay',
                VS_VALIDATION_MAX_LENGTH: 'too long',
            };

            // when
            vlossom = new Vlossom({ ...createDefaultOptions(), messages });

            // then
            expect(vlossom.messages.VS_VALIDATION_MAX_LENGTH).toBe('too long');
            expect((vlossom.messages.VS_ALERT_OK as () => string)()).toBe('Okay');
            vlossom.resetMessages();
        });
    });

    describe('storage가 차단된 환경', () => {
        it('localStorage 접근이 예외를 던져도 생성과 테마 토글이 동작한다', () => {
            // given
            const throwing = () => {
                throw new Error('SecurityError');
            };
            vi.spyOn(Storage.prototype, 'getItem').mockImplementation(throwing);
            vi.spyOn(Storage.prototype, 'setItem').mockImplementation(throwing);
            mockSystemDark(false);

            // when
            vlossom = new Vlossom(createDefaultOptions());
            vlossom.toggleTheme();

            // then
            expect(vlossom.theme).toBe('dark');
        });
    });
});
