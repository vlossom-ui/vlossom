import { describe, expect, it } from 'vitest';
import { stringUtil } from '@/utils/string-util';

describe('string-util', () => {
    describe('createID', () => {
        it('기본 크기(10)로 ID를 생성한다', () => {
            const id = stringUtil.createID();
            expect(id).toHaveLength(10);
            expect(/^[A-Za-z]+$/.test(id)).toBe(true);
        });

        it('지정된 크기로 ID를 생성한다', () => {
            const id = stringUtil.createID(5);
            expect(id).toHaveLength(5);
            expect(/^[A-Za-z]+$/.test(id)).toBe(true);
        });

        it('숫자로 시작하지 않는 ID를 생성한다', () => {
            // 여러 번 테스트하여 확률적으로 확인
            for (let i = 0; i < 100; i++) {
                const id = stringUtil.createID();
                expect(/^\d/.test(id)).toBe(false);
            }
        });

        it('매번 다른 ID를 생성한다', () => {
            const id1 = stringUtil.createID();
            const id2 = stringUtil.createID();
            expect(id1).not.toBe(id2);
        });

        it('알파벳 문자만 포함한다', () => {
            const id = stringUtil.createID(20);
            expect(/^[A-Za-z]+$/.test(id)).toBe(true);
        });
    });

    describe('convertToString', () => {
        it('문자열을 그대로 반환한다', () => {
            expect(stringUtil.convertToString('hello')).toBe('hello');
        });

        it('숫자를 문자열로 변환한다', () => {
            expect(stringUtil.convertToString(123)).toBe('123');
            expect(stringUtil.convertToString(0)).toBe('0');
            expect(stringUtil.convertToString(-456)).toBe('-456');
            expect(stringUtil.convertToString(3.14)).toBe('3.14');
        });

        it('boolean을 문자열로 변환한다', () => {
            expect(stringUtil.convertToString(true)).toBe('true');
            expect(stringUtil.convertToString(false)).toBe('false');
        });

        it('객체를 JSON 문자열로 변환한다', () => {
            const obj = { name: 'John', age: 30 };
            expect(stringUtil.convertToString(obj)).toBe(JSON.stringify(obj));
        });

        it('배열을 JSON 문자열로 변환한다', () => {
            const arr = [1, 2, 3];
            expect(stringUtil.convertToString(arr)).toBe(JSON.stringify(arr));
        });

        it('null을 문자열로 변환한다', () => {
            expect(stringUtil.convertToString(null)).toBe('null');
        });

        it('undefined를 문자열로 변환한다', () => {
            expect(stringUtil.convertToString(undefined)).toBe('undefined');
        });
    });

    describe('toStringSize', () => {
        it('숫자를 px 단위 문자열로 변환한다', () => {
            expect(stringUtil.toStringSize(100)).toBe('100px');
            expect(stringUtil.toStringSize(0)).toBe('0px');
        });

        it('소수점이 있는 숫자를 px 단위 문자열로 변환한다', () => {
            expect(stringUtil.toStringSize(10.5)).toBe('10.5px');
            expect(stringUtil.toStringSize(3.14)).toBe('3.14px');
        });

        it('숫자 문자열을 px 단위 문자열로 변환한다', () => {
            expect(stringUtil.toStringSize('100')).toBe('100px');
            expect(stringUtil.toStringSize('50.5')).toBe('50.5px');
        });

        it('이미 단위가 있는 문자열은 그대로 반환한다', () => {
            expect(stringUtil.toStringSize('100px')).toBe('100px');
            expect(stringUtil.toStringSize('50%')).toBe('50%');
            expect(stringUtil.toStringSize('2rem')).toBe('2rem');
            expect(stringUtil.toStringSize('1.5em')).toBe('1.5em');
        });

        it('단위가 없는 숫자 외의 문자열은 그대로 반환한다', () => {
            expect(stringUtil.toStringSize('auto')).toBe('auto');
            expect(stringUtil.toStringSize('inherit')).toBe('inherit');
        });
    });

    describe('toFileSizeFormat', () => {
        it('0 바이트를 포맷한다', () => {
            expect(stringUtil.toFileSizeFormat(0)).toBe('0 Bytes');
        });

        it('바이트 단위를 포맷한다', () => {
            expect(stringUtil.toFileSizeFormat(500)).toBe('500 Bytes');
            expect(stringUtil.toFileSizeFormat(1023)).toBe('1023 Bytes');
        });

        it('KB 단위를 포맷한다', () => {
            expect(stringUtil.toFileSizeFormat(1024)).toBe('1 KB');
            expect(stringUtil.toFileSizeFormat(1536)).toBe('1.5 KB');
            expect(stringUtil.toFileSizeFormat(2048)).toBe('2 KB');
        });

        it('MB 단위를 포맷한다', () => {
            expect(stringUtil.toFileSizeFormat(1048576)).toBe('1 MB'); // 1024 * 1024
            expect(stringUtil.toFileSizeFormat(1572864)).toBe('1.5 MB'); // 1024 * 1024 * 1.5
            expect(stringUtil.toFileSizeFormat(5242880)).toBe('5 MB'); // 1024 * 1024 * 5
        });

        it('GB 단위를 포맷한다', () => {
            expect(stringUtil.toFileSizeFormat(1073741824)).toBe('1 GB'); // 1024^3
            expect(stringUtil.toFileSizeFormat(2147483648)).toBe('2 GB'); // 1024^3 * 2
        });

        it('TB 단위를 포맷한다', () => {
            expect(stringUtil.toFileSizeFormat(1099511627776)).toBe('1 TB'); // 1024^4
        });

        it('소수점 이하 2자리까지 반올림한다', () => {
            expect(stringUtil.toFileSizeFormat(1234567)).toBe('1.18 MB');
            expect(stringUtil.toFileSizeFormat(123456789)).toBe('117.74 MB');
        });
    });

    describe('kebabCase', () => {
        it('camelCase를 kebab-case로 변환한다', () => {
            expect(stringUtil.kebabCase('camelCase')).toBe('camel-case');
            expect(stringUtil.kebabCase('myVariableName')).toBe('my-variable-name');
        });

        it('PascalCase를 kebab-case로 변환한다', () => {
            expect(stringUtil.kebabCase('PascalCase')).toBe('pascal-case');
            expect(stringUtil.kebabCase('MyComponentName')).toBe('my-component-name');
        });

        it('공백이 있는 문자열을 kebab-case로 변환한다', () => {
            expect(stringUtil.kebabCase('hello world')).toBe('hello-world');
            expect(stringUtil.kebabCase('foo bar baz')).toBe('foo-bar-baz');
        });

        it('이미 kebab-case인 문자열은 그대로 반환한다', () => {
            expect(stringUtil.kebabCase('kebab-case')).toBe('kebab-case');
            expect(stringUtil.kebabCase('already-kebab')).toBe('already-kebab');
        });

        it('특수문자가 있는 문자열을 변환한다', () => {
            expect(stringUtil.kebabCase('hello_world')).toBe('hello-world');
            expect(stringUtil.kebabCase('foo.bar')).toBe('foo-bar');
        });
    });

    describe('sanitizeHtml', () => {
        it('안전한 HTML은 그대로 유지한다', () => {
            expect(stringUtil.sanitizeHtml('<strong class="bold">텍스트</strong>')).toBe(
                '<strong class="bold">텍스트</strong>',
            );
        });

        it('script 태그를 제거한다', () => {
            expect(stringUtil.sanitizeHtml('<div>내용<script>alert(1)</script></div>')).toBe('<div>내용</div>');
        });

        it('이벤트 핸들러 속성을 제거한다', () => {
            expect(stringUtil.sanitizeHtml('<img src="x" onerror="alert(1)">')).toBe('<img src="x">');
        });

        it('javascript: URL을 제거한다', () => {
            expect(stringUtil.sanitizeHtml('<a href="javascript:alert(1)">링크</a>')).toBe('<a>링크</a>');
        });
    });

    describe('toSearchText', () => {
        it('원시값은 문자열로 변환한다', () => {
            expect(stringUtil.toSearchText('hello')).toBe('hello');
            expect(stringUtil.toSearchText(0)).toBe('0');
            expect(stringUtil.toSearchText(false)).toBe('false');
        });

        it('null, undefined, 함수는 빈 문자열로 변환한다', () => {
            expect(stringUtil.toSearchText(null)).toBe('');
            expect(stringUtil.toSearchText(undefined)).toBe('');
            expect(stringUtil.toSearchText(() => 'value')).toBe('');
        });

        it('객체와 배열은 중첩된 값까지 공백으로 이어 붙인다', () => {
            expect(stringUtil.toSearchText({ name: 'John', profile: { tags: ['ui', 'ux'], memo: null } })).toBe(
                'John ui ux',
            );
        });

        it('Map과 Set은 값을 순회한다', () => {
            expect(stringUtil.toSearchText(new Map([['key', 'value']]))).toBe('value');
            expect(stringUtil.toSearchText(new Set(['a', 'b']))).toBe('a b');
        });

        it('Date는 ISO 문자열로 변환하고 바이너리 값은 무시한다', () => {
            const date = new Date('2026-01-01T00:00:00.000Z');
            expect(stringUtil.toSearchText(date)).toBe('2026-01-01T00:00:00.000Z');
            expect(stringUtil.toSearchText(new Uint8Array([1, 2]))).toBe('');
        });

        it('순환 참조가 있어도 무한 루프 없이 변환한다', () => {
            const obj: Record<string, unknown> = { name: 'loop' };
            obj.self = obj;
            expect(stringUtil.toSearchText(obj)).toBe('loop');
        });
    });
});
