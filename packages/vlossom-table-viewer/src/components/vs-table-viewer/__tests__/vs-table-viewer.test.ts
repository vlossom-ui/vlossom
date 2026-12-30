import { afterEach, describe, expect, it } from 'vitest';
import { reactive } from 'vue';
import { mount, type DOMWrapper } from '@vue/test-utils';
import { useOptionsStore, type GlobalColorSchemes, type GlobalStyleSets } from 'vlossom';
import { VsTableViewer } from '@/index';

function render(value: unknown) {
    return mount(VsTableViewer, { props: { value } });
}

// 중첩 표의 행이 섞이지 않게 표의 바로 아래 행만 읽는다
function readRows(table: DOMWrapper<Element>) {
    return [...(table.element as HTMLTableElement).tBodies[0]!.rows].map((row) =>
        [...row.cells].map((cell) => cell.textContent!.trim()),
    );
}

function readColumns(table: DOMWrapper<Element>) {
    const row = (table.element as HTMLTableElement).tHead!.rows[1];
    return row ? [...row.cells].map((cell) => cell.textContent!.trim()) : [];
}

describe('VsTableViewer', () => {
    afterEach(() => {
        useOptionsStore().setColorScheme({});
        useOptionsStore().setStyleSet({});
    });

    it('colorScheme prop을 적용한다', () => {
        const wrapper = mount(VsTableViewer, { props: { value: 1, colorScheme: 'blue' } });

        expect(wrapper.classes()).toContain('vs-cs-blue');
    });

    it('styleSet prop을 적용한다', () => {
        const wrapper = mount(VsTableViewer, { props: { value: 1, styleSet: { width: '10rem' } } });

        expect(wrapper.attributes('style')).toContain('width: 10rem');
    });

    it('VsTableViewer 이름으로 등록한 전역 colorScheme과 styleSet을 적용한다', () => {
        // vlossom 타입이 아직 외부 컴포넌트 이름을 받지 않아 단언이 필요하다
        useOptionsStore().setColorScheme({ VsTableViewer: 'green' } as GlobalColorSchemes);
        useOptionsStore().setStyleSet({ narrow: { VsTableViewer: { width: '5rem' } } } as GlobalStyleSets);

        const wrapper = mount(VsTableViewer, { props: { value: 1, styleSet: 'narrow' } });

        expect(wrapper.classes()).toContain('vs-cs-green');
        expect(wrapper.attributes('style')).toContain('width: 5rem');
    });

    describe('값 표시', () => {
        it.each([
            ['문자열', 'User 1', 'User 1'],
            ['빈 문자열', '', 'Empty'],
            ['0', 0, '0'],
            ['소수', 30.123, '30.123'],
            ['false', false, 'false'],
            ['null', null, 'null'],
            ['undefined', undefined, ''],
            ['Date', new Date(2021, 8, 1, 9, 5), '2021-09-01 09:05:00'],
            ['유효하지 않은 Date', new Date('invalid'), 'Invalid Date'],
            ['날짜 문자열', '2021-09-01', '2021-09-01'],
            ['Error', new Error('fail'), 'Error: fail'],
            ['함수', function run() {}, '[Function run]'],
            ['symbol', Symbol('a'), 'Symbol(a)'],
        ])('%s', (_, value, expected) => {
            const wrapper = render(value);

            expect(wrapper.find('table').exists()).toBe(false);
            expect(wrapper.text()).toBe(expected);
        });
    });

    describe('표', () => {
        it('객체는 필드마다 한 행으로 보여준다', () => {
            const table = render({ name: 'Tom', age: 3 }).find('table');

            expect(table.find('button').text()).toBe('2 keys');
            expect(readRows(table)).toEqual([
                ['name', 'Tom'],
                ['age', '3'],
            ]);
        });

        it('class instance는 상속한 필드까지 보여주고 getter는 보여주지 않는다', () => {
            class User {
                name = 'Tom';
                get label() {
                    return `User ${this.name}`;
                }
            }
            class Admin extends User {
                role = 'admin';
            }

            expect(readRows(render(new Admin()).find('table'))).toEqual([
                ['name', 'Tom'],
                ['role', 'admin'],
            ]);
        });

        it('객체 배열은 모든 항목의 필드를 열로 모으고, 없는 값은 비워 둔다', () => {
            const table = render([{ id: 1 }, { id: 2, constructor: 'Kia' }]).find('table');

            expect(table.find('button').text()).toBe('2 items');
            expect(readColumns(table)).toEqual(['id', 'constructor']);
            expect(readRows(table)).toEqual([
                ['1', ''],
                ['2', 'Kia'],
            ]);
        });

        it('객체 배열에 섞인 다른 값은 한 행 전체에 보여준다', () => {
            const table = render([5, { id: 1, name: 'Kim' }]).find('table');

            expect(readRows(table)).toEqual([['5'], ['1', 'Kim']]);
            expect(table.find('tbody td').attributes('colspan')).toBe('2');
        });

        it('배열과 Set은 항목마다 한 행으로 보여준다', () => {
            expect(readRows(render(['a', 'b']).find('table'))).toEqual([['a'], ['b']]);

            const set = render(new Set([1])).find('table');
            expect(set.find('button').text()).toBe('Set (1 item)');
            expect(readRows(set)).toEqual([['1']]);
        });

        it('Map은 Key와 Value 열로 보여준다', () => {
            const table = render(new Map([['a', 1]])).find('table');

            expect(table.find('button').text()).toBe('Map (1 item)');
            expect(readColumns(table)).toEqual(['Key', 'Value']);
            expect(readRows(table)).toEqual([['a', '1']]);
        });

        it('빈 객체만 있는 배열도 항목마다 한 행으로 보여준다', () => {
            expect(readRows(render([{}, {}]).find('table'))).toEqual([['0 keys'], ['0 keys']]);
        });

        it('중첩된 값은 셀 안에 표로 보여준다', () => {
            const nested = render({ user: { tags: ['a'] } }).findAll('td table');

            expect(nested).toHaveLength(2);
            expect(readRows(nested[1]!)).toEqual([['a']]);
        });

        it('값이 바뀌면 다시 그린다', async () => {
            const value = reactive({ list: [1] });
            const wrapper = render(value);

            value.list.push(2);
            await wrapper.vm.$nextTick();

            expect(readRows(wrapper.find('td table'))).toEqual([['1'], ['2']]);
        });
    });

    describe('순환 참조', () => {
        it('자기 자신을 다시 만나면 [Circular]로 끝낸다', () => {
            const value: Record<string, unknown> = { id: 1 };
            value.self = value;

            const expected = [
                ['id', '1'],
                ['self', '[Circular]'],
            ];
            expect(readRows(render(value).find('table'))).toEqual(expected);
            expect(readRows(render(reactive(value)).find('table'))).toEqual(expected);
        });

        it('순환이 아니라 같은 객체를 여러 번 쓴 경우는 모두 보여준다', () => {
            const shared = { id: 1 };
            const wrapper = render({ a: shared, b: shared });

            expect(wrapper.findAll('td table')).toHaveLength(2);
            expect(wrapper.text()).not.toContain('[Circular]');
        });
    });

    describe('접기와 더 보기', () => {
        it('헤더를 누르면 접고 펼친다', async () => {
            const wrapper = render({ id: 1 });
            const toggle = wrapper.find('button');
            expect(toggle.attributes('aria-expanded')).toBe('true');

            await toggle.trigger('click');
            expect(toggle.attributes('aria-expanded')).toBe('false');
            expect(wrapper.find('tbody').exists()).toBe(false);

            await toggle.trigger('click');
            expect(wrapper.find('tbody').exists()).toBe(true);
        });

        it('여섯 번째 깊이의 표부터는 접혀 있다', () => {
            const toggles = render({ a: { a: { a: { a: { a: { a: 1 } } } } } }).findAll('button');

            expect(toggles.map((toggle) => toggle.attributes('aria-expanded'))).toEqual([
                ...Array(5).fill('true'),
                'false',
            ]);
        });

        it('300개까지 보여주고, 더 보기를 누르면 나머지를 보여준다', async () => {
            const wrapper = render(Array.from({ length: 301 }, (_, index) => index));
            const more = wrapper.find('.vs-table-viewer-more');
            expect(more.text()).toBe('Show more (1)');
            expect(wrapper.findAll('.vs-table-viewer-value')).toHaveLength(300);

            await more.trigger('click');
            expect(wrapper.findAll('.vs-table-viewer-value')).toHaveLength(301);
            expect(wrapper.find('.vs-table-viewer-more').exists()).toBe(false);
        });

        it('중첩된 목록은 10개까지 보여주고, 더 보기를 누르면 나머지를 보여준다', async () => {
            const wrapper = render({ list: Array.from({ length: 12 }, (_, index) => index) });
            const more = wrapper.find('.vs-table-viewer-more');
            expect(more.text()).toBe('Show more (2)');
            expect(wrapper.findAll('.vs-table-viewer-value')).toHaveLength(10);

            await more.trigger('click');
            expect(wrapper.findAll('.vs-table-viewer-value')).toHaveLength(12);
        });

        it('중첩된 객체의 필드는 10개가 넘어도 모두 보여준다', () => {
            const fields = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`key${index}`, index]));

            expect(render({ fields }).findAll('.vs-table-viewer-value')).toHaveLength(12);
        });
    });

    describe('헤더 고정', () => {
        function getTops(value: unknown) {
            return render(value)
                .findAll<HTMLElement>('thead th')
                .map((th) => th.element.style.top.match(/\* (\d+)\)/)?.[1]);
        }

        it('중첩 표의 헤더는 바깥 표의 헤더 행 아래에 쌓인다', () => {
            // 바깥 요약, 바깥 열, 안쪽 요약, 안쪽 열
            expect(getTops([{ list: [{ id: 1 }] }])).toEqual(['0', '1', '2', '3']);
            // 객체는 열 행이 없어 한 행만 차지한다
            expect(getTops({ list: [{ id: 1 }] })).toEqual(['0', '1', '2']);
        });

        it('바깥 헤더가 안쪽 헤더를 덮는다', () => {
            const headers = render({ a: { b: 1 } }).findAll<HTMLElement>('thead th');
            const [outer, inner] = headers.map((th) => Number(th.element.style.zIndex));

            expect(outer).toBeGreaterThan(inner!);
        });

        it('네 번째 깊이의 표부터는 고정하지 않는다', () => {
            expect(getTops({ a: { a: { a: { a: 1 } } } })).toEqual(['0', '1', '2', undefined]);
        });
    });
});
