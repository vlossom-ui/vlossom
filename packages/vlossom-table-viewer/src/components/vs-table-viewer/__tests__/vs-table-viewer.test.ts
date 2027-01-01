import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, reactive, ref, type Slots } from 'vue';
import { flushPromises, mount, type DOMWrapper } from '@vue/test-utils';
import { useOptionsStore } from 'vlossom';
import {
    createVsTableViewer,
    ValueElement,
    VsTableViewer,
    type VsTableViewerOption,
    type VsTableViewerPathArgs,
} from '@/index';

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

    it('styleSet의 $headerHeight를 CSS 변수로, $search를 검색창에 적용한다', () => {
        const wrapper = mount(VsTableViewer, {
            props: {
                value: [1],
                options: [{ path: '', search: true }],
                styleSet: { $headerHeight: '3rem', $search: { $input: { color: 'red' } } },
            },
        });

        expect(wrapper.attributes('style')).toContain('--vs-table-viewer-headerHeight: 3rem');
        expect(wrapper.find('.vs-tv-search .vs-input').attributes('style')).toContain('width: 15rem');
        expect(wrapper.find('.vs-tv-search input').attributes('style')).toContain('color: red');
    });

    it('VsTableViewer 이름으로 등록한 전역 colorScheme과 styleSet을 적용한다', () => {
        useOptionsStore().setColorScheme({ VsTableViewer: 'green' });
        useOptionsStore().setStyleSet({ narrow: { VsTableViewer: { width: '5rem' } } });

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

        it('boolean은 true와 false를 class로 구분한다', () => {
            expect(render(true).find('.vs-boolean').classes()).toContain('vs-true');
            expect(render(false).find('.vs-boolean').classes()).not.toContain('vs-true');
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
            const more = wrapper.find('.vs-tv-more');
            expect(more.text()).toBe('Show more (1)');
            expect(wrapper.findAll('.vs-tv-value')).toHaveLength(300);

            await more.trigger('click');
            expect(wrapper.findAll('.vs-tv-value')).toHaveLength(301);
            expect(wrapper.find('.vs-tv-more').exists()).toBe(false);
        });

        it('중첩된 목록은 10개까지 보여주고, 더 보기를 누르면 나머지를 보여준다', async () => {
            const wrapper = render({ list: Array.from({ length: 12 }, (_, index) => index) });
            const more = wrapper.find('.vs-tv-more');
            expect(more.text()).toBe('Show more (2)');
            expect(wrapper.findAll('.vs-tv-value')).toHaveLength(10);

            await more.trigger('click');
            expect(wrapper.findAll('.vs-tv-value')).toHaveLength(12);
        });

        it('중첩된 객체의 필드는 10개가 넘어도 모두 보여준다', () => {
            const fields = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`key${index}`, index]));

            expect(render({ fields }).findAll('.vs-tv-value')).toHaveLength(12);
        });
    });

    it('중첩 값이 null에서 객체로 바뀌어도 모든 필드를 보여준다', async () => {
        const wrapper = render({ user: null });
        const user = Object.fromEntries(Array.from({ length: 20 }, (_, index) => [`field${index}`, index]));

        await wrapper.setProps({ value: { user } });

        expect(readRows(wrapper.find('table table'))).toHaveLength(20);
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

    describe('options', () => {
        function renderWith(value: unknown, ...options: VsTableViewerOption[]) {
            return mount(VsTableViewer, { props: { value, options } });
        }
        const rows = (wrapper: ReturnType<typeof renderWith>) => readRows(wrapper.find('table'));

        it('경로가 맞는 값에만 적용한다', () => {
            const value = [
                { a: 0, b: 0 },
                { a: 0, b: 0 },
                { a: 0, b: 0 },
            ];

            expect(rows(renderWith(value, { path: '[].a', zeroCharacter: '-' }))).toEqual(Array(3).fill(['-', '0']));
            expect(rows(renderWith(value, { path: '[0, 2].b', zeroCharacter: '-' }))).toEqual([
                ['0', '-'],
                ['0', '0'],
                ['0', '-'],
            ]);
            expect(rows(renderWith(value, { path: '[0].a|[1].b', zeroCharacter: '-' }))).toEqual([
                ['-', '0'],
                ['0', '-'],
                ['0', '0'],
            ]);
        });

        it('중첩 경로를 점과 대괄호로 지정한다', () => {
            const value = [{ Children: [{ Age: 1 }, { Age: 2 }] }];
            const wrapper = renderWith(value, { path: '[0].Children.[1].Age', formatter: (age) => `${age}살` });

            expect(readRows(wrapper.find('td table'))).toEqual([['1'], ['2살']]);
        });

        it('path 함수는 최상위부터의 경로, 값, 깊이를 받는다', () => {
            const calls: unknown[] = [];
            const path: VsTableViewerOption['path'] = ({ path: valuePath, value, depth }) => {
                calls.push([valuePath, value, depth]);
                return value === 5;
            };

            expect(rows(renderWith([{ 'a.b': 5 }], { path, formatter: () => 'five' }))).toEqual([['five']]);
            expect(calls).toContainEqual([['', '[0]', 'a.b'], 5, 1]);
        });

        it('여러 옵션이 맞으면 뒤에 적은 옵션이 우선하고, 다른 필드는 합친다', () => {
            const wrapper = renderWith(
                { price: 1.234 },
                { path: 'price', decimal: 1, style: { color: 'red' } },
                { path: 'price', decimal: 2 },
            );

            expect(rows(wrapper)).toEqual([['price', '1.23']]);
            expect(wrapper.find('.vs-number').attributes('style')).toContain('color: red');
        });

        it('함수로 지정한 필드는 값을 받아 계산한다', () => {
            const wrapper = renderWith([1, -1], {
                path: '[]',
                style: (value) => ({ color: value < 0 ? 'red' : 'blue' }),
            });

            expect(wrapper.findAll('.vs-number').map((value) => value.attributes('style'))).toEqual([
                'color: blue;',
                'color: red;',
            ]);
        });

        it('날짜를 format과 timezone으로 표시한다', () => {
            const date = new Date('2021-09-01T00:00:00Z');
            const option = { path: '', format: 'YYYY-MM-DD HH:mm', timezone: 'Asia/Seoul' };

            expect(renderWith(date, option).text()).toBe('2021-09-01 09:00');
            expect(renderWith('2021-09-01T00:00:00Z', option).text()).toBe('2021-09-01 09:00');
            expect(renderWith(new Date('invalid'), option).text()).toBe('Invalid Date');
        });

        it('type으로 타입을 바꾸고, null과 undefined에는 적용하지 않는다', () => {
            const option = { path: '[]', type: ValueElement.DateTime, format: 'YYYY', timezone: 'UTC' };

            expect(rows(renderWith([1630454400000, null, undefined], option))).toEqual([['2021'], ['null'], ['']]);
            expect(renderWith({ a: 1 }, { path: '', type: 'string' }).text()).toBe('{"a":1}');
            expect(renderWith('1.55', { path: '', type: 'number', decimal: 1, locales: 'en' }).text()).toBe('1.6');
        });

        it('MultiLine 타입으로 지정한 값만 <br>을 줄바꿈으로 보여준다', () => {
            const text = 'a<br>b<BR />c\nd <b>e</b>';
            const wrapper = mount(VsTableViewer, {
                props: {
                    value: { plain: text, multi: text },
                    options: [{ path: 'multi', type: ValueElement.MultiLine }],
                },
            });

            expect(wrapper.find('.vs-string').text()).toBe(text);
            expect(wrapper.find('.vs-multi-line').text()).toBe('a\nb\nc\nd <b>e</b>');
        });

        it('그릴 수 없는 표 타입은 무시한다', () => {
            expect(renderWith(1, { path: '', type: 'object' }).text()).toBe('1');
            expect(renderWith({ a: 1 }, { path: '', type: 'array' }).find('button').text()).toBe('1 key');
        });

        it('timezone, decimal, locales가 잘못되면 에러를 내지 않고 원래 값을 보여준다', () => {
            const date = new Date(2021, 8, 1);

            expect(renderWith(date, { path: '', timezone: 'Asia/Nowhere' }).text()).toBe(String(date));
            expect(renderWith(1.5, { path: '', decimal: -1 }).text()).toBe('1.5');
            expect(renderWith(1.5, { path: '', locales: 'not_a_locale' }).text()).toBe('1.5');
        });

        it('항목의 경로에 지정한 style을 객체 배열의 행에 적용한다', () => {
            const wrapper = renderWith([{ id: 1 }, { id: 2 }], {
                path: '[]',
                style: ({ id }) => ({ color: id === 2 ? 'red' : undefined }),
            });
            const rows = wrapper.findAll('tbody tr');

            expect(rows[0]!.attributes('style')).toBeUndefined();
            expect(rows[1]!.attributes('style')).toContain('color: red');
        });

        it('숫자를 decimal, locales, zeroCharacter로 표시한다', () => {
            expect(renderWith(1234.5678, { path: '', locales: 'en-US' }).text()).toBe('1,234.5678');
            expect(renderWith(1234.5678, { path: '', locales: 'en-US', decimal: 0 }).text()).toBe('1,235');
            expect(renderWith(0, { path: '', zeroCharacter: '-' }).text()).toBe('-');
        });

        it('keys는 보여줄 필드와 순서를 정한다', () => {
            const wrapper = renderWith([{ 15: 1, Key: 'US', hidden: true }], { path: '', keys: ['Key', '15'] });
            expect(readColumns(wrapper.find('table'))).toEqual(['Key', '15']);
            expect(rows(wrapper)).toEqual([['US', '1']]);

            const object = renderWith({ a: 1, b: 2, c: 3 }, { path: '', keys: ['c', 'a'] });
            expect(object.find('button').text()).toBe('2 keys');
            expect(rows(object)).toEqual([
                ['c', '3'],
                ['a', '1'],
            ]);
        });

        it('keys에 적은 getter를 보여주고, 에러가 나면 에러를 보여준다', () => {
            class User {
                #first = 'Tom';
                get label() {
                    return `User ${this.#first}`;
                }
                get broken() {
                    throw new Error('fail');
                }
            }
            const option = { path: '', keys: ['label', 'broken'] };
            const expected = [
                ['label', 'User Tom'],
                ['broken', 'Error: fail'],
            ];

            expect(rows(renderWith(new User(), option))).toEqual(expected);
            expect(rows(renderWith(reactive(new User()), option))).toEqual(expected);
        });

        it('title, open, showMore를 표마다 지정한다', async () => {
            const wrapper = renderWith(
                { list: [1, 2, 3], closed: [1] },
                { path: '', title: 'Root' },
                { path: 'list', showMore: 1 },
                { path: 'closed', open: false },
            );
            const toggles = wrapper.findAll('.vs-tv-toggle');
            expect(toggles.map((toggle) => [toggle.text(), toggle.attributes('aria-expanded')])).toEqual([
                ['Root (2 keys)', 'true'],
                ['3 items', 'true'],
                ['1 item', 'false'],
            ]);

            await wrapper.find('.vs-tv-more').trigger('click');
            expect(wrapper.find('.vs-tv-more').text()).toBe('Show more (1)');
        });

        it('options가 바뀌면 다시 표시한다', async () => {
            const wrapper = renderWith(0);
            await wrapper.setProps({ options: [{ path: '', zeroCharacter: '-' }] });

            expect(wrapper.text()).toBe('-');
        });
    });

    describe('링크', () => {
        it('주소인 문자열은 새 탭에서 여는 링크로 보여준다', () => {
            const link = render('https://vlossom.io').find('a');

            expect(link.text()).toBe('https://vlossom.io');
            expect(link.attributes()).toMatchObject({
                href: 'https://vlossom.io',
                target: '_blank',
                rel: 'noopener noreferrer',
            });
        });

        it('url과 linkText를 적용하고, 링크가 없으면 linkText를 쓰지 않는다', () => {
            const options: VsTableViewerOption[] = [
                { path: 'id', url: (id: number) => `/users/${id}` },
                { path: 'site', linkText: 'Open' },
                { path: 'name|unsafe|empty', linkText: 'Open' },
                { path: 'unsafe|empty', url: (value) => value || '/empty' },
            ];
            const value = { id: 1, site: 'www.a.com', name: 'Tom', unsafe: 'javascript:alert(1)', empty: null };
            const wrapper = mount(VsTableViewer, { props: { value, options } });

            expect(wrapper.findAll('a').map((el) => [el.attributes('href'), el.text()])).toEqual([
                ['/users/1', '1'],
                ['https://www.a.com', 'Open'],
            ]);
            expect(readRows(wrapper.find('table')).slice(2)).toEqual([
                ['name', 'Tom'],
                ['unsafe', 'javascript:alert(1)'],
                ['empty', 'null'],
            ]);
        });
    });

    describe('복사', () => {
        const writeText = vi.fn<(text: string) => Promise<void>>();

        beforeEach(() => {
            writeText.mockReset().mockResolvedValue(undefined);
            vi.stubGlobal('navigator', { clipboard: { writeText } });
        });

        afterEach(() => {
            vi.unstubAllGlobals();
        });

        it('copy를 지정한 값과 표에만 버튼을 보여준다', () => {
            const value = { a: 1, b: 2, empty: '', nothing: null };

            expect(mount(VsTableViewer, { props: { value } }).find('.vs-tv-copy').exists()).toBe(false);
            expect(
                mount(VsTableViewer, {
                    props: { value, options: [{ path: '|b|empty|nothing', copy: true }] },
                }).findAll('.vs-tv-copy'),
            ).toHaveLength(2);
        });

        it('화면에 표시한 텍스트가 아니라 원래 값을 복사하고, 표는 JSON으로 복사한다', async () => {
            const value = { price: 1234.567 };
            const options = [
                { path: '|price', copy: true },
                { path: 'price', decimal: 0 },
            ];
            const buttons = mount(VsTableViewer, { props: { value, options } }).findAll('.vs-tv-copy');

            await buttons[0]!.trigger('click');
            await buttons[1]!.trigger('click');

            expect(writeText.mock.calls).toEqual([[JSON.stringify(value, null, 2)], ['1234.567']]);
        });

        it('복사에 성공했을 때만 완료로 표시하고, 표를 접지 않는다', async () => {
            const wrapper = mount(VsTableViewer, { props: { value: { a: 1 }, options: [{ path: '', copy: true }] } });
            const button = wrapper.find('.vs-tv-copy');

            writeText.mockRejectedValueOnce(new Error('denied'));
            await button.trigger('click');
            await flushPromises();
            expect(button.attributes('aria-label')).toBe('Copy');

            await button.trigger('click');
            await flushPromises();
            expect(button.attributes('aria-label')).toBe('Copied');
            expect(wrapper.find('.vs-tv-toggle').attributes('aria-expanded')).toBe('true');
        });

        describe('행', () => {
            const users = [
                { name: 'Tom', age: 1 },
                { name: 'Mary', age: 2 },
                { name: 'Kim', age: 3 },
            ];

            function renderRows(value: unknown, options: VsTableViewerOption[]) {
                return mount(VsTableViewer, { props: { value, options } });
            }

            function readColspans(wrapper: ReturnType<typeof renderRows>) {
                return wrapper.findAll('[colspan]').map((cell) => cell.attributes('colspan'));
            }

            it('keys로 숨긴 필드까지 원래 객체를 복사한다', async () => {
                const wrapper = renderRows(users, [
                    { path: '', keys: ['name'] },
                    { path: '[]', copy: true },
                ]);
                const buttons = wrapper.findAll('.vs-tv-copy');

                expect(buttons).toHaveLength(3);
                await buttons[1]!.trigger('click');

                expect(writeText).toHaveBeenCalledExactlyOnceWith(JSON.stringify(users[1], null, 2));
            });

            it('경로와 함수로 지정한 행에만 버튼을 보여준다', () => {
                const getButtons = (option: VsTableViewerOption) =>
                    renderRows(users, [option])
                        .findAll('tbody tr')
                        .map((row) => row.find('.vs-tv-copy').exists());

                expect(getButtons({ path: '[0,2]', copy: true })).toEqual([true, false, true]);
                expect(getButtons({ path: '[]', copy: (user) => user.age === 2 })).toEqual([false, true, false]);
                expect(getButtons({ path: ({ depth }) => depth === 1, copy: true })).toEqual([true, true, true]);
            });

            it('중첩 표의 행도 복사한다', async () => {
                const wrapper = renderRows(
                    [{ orders: [{ id: 1 }, { id: 2 }] }],
                    [{ path: '[].orders.[]', copy: true }],
                );

                await wrapper.findAll('.vs-tv-copy')[1]!.trigger('click');

                expect(writeText).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ id: 2 }, null, 2));
            });

            it('복사할 행이 없으면 버튼 열을 만들지 않는다', () => {
                const wrapper = renderRows(users, [{ path: '[]', copy: false }]);

                expect(wrapper.find('.vs-tv-actions').exists()).toBe(false);
                expect(readColspans(wrapper)).toEqual(['2']);
            });

            it('복사할 행이 더 보기에 가려져 있어도 버튼 열을 만들고, 제목과 더 보기의 너비를 맞춘다', () => {
                const wrapper = renderRows(users, [
                    { path: '', showMore: 1 },
                    { path: '[2]', copy: true },
                ]);

                expect(wrapper.findAll('.vs-tv-actions')).toHaveLength(2);
                expect(wrapper.find('.vs-tv-copy').exists()).toBe(false);
                expect(readColspans(wrapper)).toEqual(['3', '3']);
            });

            it('객체가 아닌 항목에는 셀의 복사 버튼만 보여준다', () => {
                const wrapper = renderRows([{ a: 1, b: 2 }, 'text'], [{ path: '[]', copy: true }]);
                const cells = wrapper.findAll('tbody tr')[1]!.findAll('td');

                expect(cells.map((cell) => cell.findAll('.vs-tv-copy').length)).toEqual([1, 0]);
                expect(cells[0]!.attributes('colspan')).toBe('2');
            });

            it.each([
                ['', 'Copy'],
                ['[0]', 'Copy row'],
                ['[0].name', 'Copy'],
            ])('%j의 버튼에 포커스하면 툴팁을 보여주고, 복사하면 완료로 바꾼다', async (path, label) => {
                const wrapper = mount(VsTableViewer, {
                    attachTo: document.body,
                    props: { value: users, options: [{ path, copy: true }], colorScheme: 'blue' },
                });
                const button = wrapper.find('.vs-tv-copy');
                expect(button.attributes('aria-label')).toBe(label);

                await button.trigger('focusin');
                await vi.waitFor(() => expect(document.querySelector('.vs-tooltip')?.textContent).toBe(label));
                expect(document.querySelector('.vs-tooltip')!.classList).toContain('vs-cs-blue');

                await button.trigger('click');
                await flushPromises();
                expect(document.querySelector('.vs-tooltip')?.textContent).toBe('Copied');
                expect(button.attributes('aria-label')).toBe('Copied');

                wrapper.unmount();
            });
        });
    });

    describe('slot', () => {
        const describeArgs = ({ value, path, depth }: VsTableViewerPathArgs) =>
            h('i', `${JSON.stringify(value)} ${path.join('.')} ${depth}`);

        function readSlots(wrapper: { findAll: (selector: string) => DOMWrapper<Element>[] }) {
            return wrapper.findAll('i').map((element) => element.text());
        }

        it('toolbar를 모든 표의 복사 버튼과 검색창 사이에 보여주고, 표의 값, 경로, 깊이를 넘긴다', () => {
            const wrapper = mount(VsTableViewer, {
                props: { value: { a: [1] }, options: [{ path: '', copy: true, search: true }] },
                slots: { toolbar: describeArgs },
            });

            expect(readSlots(wrapper)).toEqual(['{"a":[1]}  0', '[1] .a 1']);
            const order = wrapper.findAll('.vs-tv-copy, i, .vs-tv-search').slice(0, 3);
            expect(order.map((element) => element.element.tagName)).toEqual(['BUTTON', 'I', 'DIV']);
        });

        it('toolbar를 눌러도 표를 접지 않는다', async () => {
            const wrapper = mount(VsTableViewer, { props: { value: [1] }, slots: { toolbar: () => h('i') } });

            await wrapper.find('i').trigger('click');

            expect(wrapper.find('.vs-tv-toggle').attributes('aria-expanded')).toBe('true');
        });

        it('actions를 객체 배열의 행마다 보여주고, 행의 값, 경로, 깊이를 넘긴다', () => {
            const wrapper = mount(VsTableViewer, {
                props: { value: { list: [1], rows: [{ id: 1 }, 'text', { id: 2 }] } },
                slots: { actions: describeArgs },
            });

            expect(readSlots(wrapper)).toEqual(['{"id":1} .rows.[0] 2', '{"id":2} .rows.[2] 2']);
        });

        it('actions 옵션이 false인 표에는 slot과 버튼 열을 넣지 않고, 행 복사 버튼은 남긴다', () => {
            const mountRows = (options: VsTableViewerOption[]) =>
                mount(VsTableViewer, { props: { value: [{ id: 1 }], options }, slots: { actions: describeArgs } });

            const hidden = mountRows([{ path: '', actions: false }]);
            expect(readSlots(hidden)).toEqual([]);
            expect(hidden.find('.vs-tv-actions').exists()).toBe(false);

            const copyOnly = mountRows([
                { path: '', actions: false },
                { path: '[]', copy: true },
            ]);
            expect(readSlots(copyOnly)).toEqual([]);
            expect(copyOnly.findAll('.vs-tv-actions .vs-tv-copy')).toHaveLength(1);
        });

        it('중첩 표에서도 slot이 생기고 사라지는 것과 slot이 쓰는 상태의 변화를 반영한다', async () => {
            const slotName = ref<'toolbar' | 'actions' | undefined>();
            const text = ref('a');
            const value = { rows: [{ id: 1 }] };
            const wrapper = mount(
                defineComponent({
                    setup() {
                        return () => {
                            const slots: Slots = slotName.value ? { [slotName.value]: () => [h('i', text.value)] } : {};
                            return h(VsTableViewer, { value }, slots);
                        };
                    },
                }),
            );
            const readNested = () => readSlots(wrapper.find('.vs-tv-table .vs-tv-table'));

            expect(readNested()).toEqual([]);
            slotName.value = 'toolbar';
            await nextTick();
            expect(readNested()).toEqual(['a']);
            text.value = 'b';
            await nextTick();
            expect(readNested()).toEqual(['b']);
            slotName.value = 'actions';
            await nextTick();
            expect(readNested()).toEqual(['b']);
            expect(wrapper.find('.vs-tv-table .vs-tv-table .vs-tv-header').attributes('colspan')).toBe('2');
            slotName.value = undefined;
            await nextTick();
            expect(readNested()).toEqual([]);
            expect(wrapper.find('.vs-tv-actions').exists()).toBe(false);
        });

        it('부모가 다시 그려져도 slot 내용의 상태를 유지한다', async () => {
            const count = ref(0);
            const onMounted = vi.fn<() => void>();
            const Child = defineComponent({ mounted: onMounted, render: () => h('i') });
            const value = [1];
            mount(
                defineComponent({
                    setup() {
                        return () => h(VsTableViewer, { value, title: count.value }, { toolbar: () => [h(Child)] });
                    },
                }),
            );

            count.value++;
            await nextTick();

            expect(onMounted).toHaveBeenCalledOnce();
        });
    });

    describe('한 단계씩 펼치기와 접기', () => {
        const value = {
            teams: [{ members: [{ tags: ['a'] }] }],
            etc: { list: ['b'] },
        };

        function renderSteps(options: VsTableViewerOption[] = [], props: { value?: unknown; openDepth?: number } = {}) {
            return mount(VsTableViewer, {
                props: { value, openDepth: 1, ...props, options: [{ path: '', openStep: true }, ...options] },
            });
        }

        // 화면에 있는 표의 펼침 상태를 위에서부터 읽는다
        function readOpen(wrapper: ReturnType<typeof renderSteps>) {
            return wrapper
                .findAll('.vs-tv-toggle')
                .map((toggle) => (toggle.attributes('aria-expanded') === 'true' ? 1 : 0));
        }

        async function step(wrapper: ReturnType<typeof renderSteps>, name: 'Expand' | 'Collapse', index = 0) {
            await wrapper.findAll(`[aria-label="${name} one level"]`)[index]!.trigger('click');
        }

        async function readDisabled(wrapper: ReturnType<typeof renderSteps>) {
            // 안쪽 표가 그려진 다음에 버튼이 갱신된다
            await nextTick();
            return wrapper.findAll('.vs-tv-open-step').map((button) => button.attributes('aria-disabled'));
        }

        it('openStep을 지정한 표에만 toolbar와 검색창 사이에 버튼을 보여준다', () => {
            expect(render(value).find('.vs-tv-open-step').exists()).toBe(false);

            const wrapper = mount(VsTableViewer, {
                props: { value, openDepth: 1, options: [{ path: '', openStep: true, search: true }] },
                slots: { toolbar: () => h('i') },
            });
            const elements = wrapper.findAll('.vs-tv-header')[0]!.findAll('i, .vs-tv-open-step, .vs-tv-search');
            expect(elements.map(({ element }) => element.getAttribute('aria-label') ?? element.tagName)).toEqual([
                'I',
                'Expand one level',
                'Collapse one level',
                'DIV',
            ]);
        });

        it('한 단계씩 펼치고 접으며, 끝에 닿으면 비활성화하고 자기 표는 접지 않는다', async () => {
            const wrapper = renderSteps();
            expect(readOpen(wrapper)).toEqual([1, 0, 0]);
            expect(await readDisabled(wrapper)).toEqual(['false', 'true']);

            await step(wrapper, 'Expand');
            expect(readOpen(wrapper)).toEqual([1, 1, 0, 1, 0]);
            await step(wrapper, 'Expand');
            expect(readOpen(wrapper)).toEqual([1, 1, 1, 0, 1, 1]);
            await step(wrapper, 'Expand');
            expect(readOpen(wrapper)).toEqual([1, 1, 1, 1, 1, 1]);
            expect(await readDisabled(wrapper)).toEqual(['true', 'false']);

            await step(wrapper, 'Collapse');
            expect(readOpen(wrapper)).toEqual([1, 1, 1, 0, 1, 1]);
            await step(wrapper, 'Collapse');
            expect(readOpen(wrapper)).toEqual([1, 1, 0, 1, 0]);
            await step(wrapper, 'Collapse');
            await step(wrapper, 'Collapse');
            expect(readOpen(wrapper)).toEqual([1, 0, 0]);
        });

        it('openDepth가 데이터보다 깊어도 처음 누를 때부터 접힌다', async () => {
            const wrapper = renderSteps([], { openDepth: 5 });

            await step(wrapper, 'Collapse');

            expect(readOpen(wrapper)).toEqual([1, 1, 1, 0, 1, 1]);
        });

        it('직접 바꾼 표가 섞여 있으면 가장 얕은 닫힌 표만 펼치고 나머지는 그대로 둔다', async () => {
            const wrapper = renderSteps([], { openDepth: 5 });
            await wrapper.findAll('.vs-tv-toggle')[4]!.trigger('click');
            expect(readOpen(wrapper)).toEqual([1, 1, 1, 1, 0]);

            await step(wrapper, 'Expand');

            expect(readOpen(wrapper)).toEqual([1, 1, 1, 1, 1, 0]);
        });

        it('닫힌 표의 버튼을 누르면 그 표부터 펼친다', async () => {
            const wrapper = renderSteps([], { openDepth: 0 });
            expect(await readDisabled(wrapper)).toEqual(['false', 'true']);

            await step(wrapper, 'Expand');

            expect(readOpen(wrapper)).toEqual([1, 0, 0]);
        });

        it('중첩 표의 버튼은 그 표 안쪽에만 적용한다', async () => {
            const wrapper = renderSteps([{ path: 'etc', openStep: true }], { openDepth: 5 });

            await step(wrapper, 'Collapse', 1);

            expect(readOpen(wrapper)).toEqual([1, 1, 1, 1, 1, 0]);
        });

        it('더 보기로 나타난 표는 open 옵션이 아니라 마지막 단계를 따른다', async () => {
            const wrapper = renderSteps(
                [
                    { path: '', showMore: 2 },
                    { path: '[].a', open: true },
                ],
                { value: [{ a: [1] }, { a: [2] }, { a: [3] }] },
            );
            expect(readOpen(wrapper)).toEqual([1, 1, 1]);

            await step(wrapper, 'Collapse');
            await wrapper.find('.vs-tv-more').trigger('click');

            expect(readOpen(wrapper)).toEqual([1, 0, 0, 0]);
        });

        it('표가 아닌 값과 순환 참조는 펼칠 표로 세지 않는다', async () => {
            const circular: Record<string, unknown> = { text: 'a' };
            circular.self = circular;

            expect(await readDisabled(renderSteps([], { value: circular }))).toEqual(['true', 'true']);
        });

        it('값이 바뀌어 표가 사라지면 비활성화한다', async () => {
            const wrapper = renderSteps([], { value: { a: [1] } });
            expect(await readDisabled(wrapper)).toEqual(['false', 'true']);

            await wrapper.setProps({ value: { a: 1 } });
            expect(await readDisabled(wrapper)).toEqual(['true', 'true']);

            await wrapper.setProps({ value: { b: [1] } });
            expect(await readDisabled(wrapper)).toEqual(['false', 'true']);

            await wrapper.setProps({ value: {} });
            expect(await readDisabled(wrapper)).toEqual(['true', 'true']);
        });

        it('포커스하면 툴팁을 보여준다', async () => {
            const wrapper = mount(VsTableViewer, {
                attachTo: document.body,
                props: { value, options: [{ path: '', openStep: true }], colorScheme: 'blue' },
            });

            await wrapper.find('.vs-tv-open-step').trigger('focusin');
            await vi.waitFor(() => expect(document.querySelector('.vs-tooltip')?.textContent).toBe('Expand one level'));
            expect(document.querySelector('.vs-tooltip')!.classList).toContain('vs-cs-blue');

            wrapper.unmount();
        });
    });

    describe('검색', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        function renderSearch(value: unknown, options: VsTableViewerOption[] = []) {
            return mount(VsTableViewer, { props: { value, options: [{ path: '', search: true }, ...options] } });
        }

        async function search(wrapper: ReturnType<typeof renderSearch>, text: string) {
            // 마운트한 직후의 입력은 VsInput이 초기화로 보고 무시한다
            await nextTick();
            await wrapper.find('.vs-tv-search input').setValue(text);
            await vi.advanceTimersByTimeAsync(500);
        }

        it('search를 지정한 표에만 검색창을 보여준다', () => {
            expect(
                render([{ a: [1] }])
                    .find('.vs-tv-search')
                    .exists(),
            ).toBe(false);
            expect(renderSearch([{ a: [1] }]).findAll('.vs-tv-search')).toHaveLength(1);
        });

        it('검색창에 colorScheme을 전달한다', () => {
            const wrapper = mount(VsTableViewer, {
                props: { value: [1], colorScheme: 'purple', options: [{ path: '', search: true }] },
            });

            expect(wrapper.find('.vs-tv-search .vs-input').classes()).toContain('vs-cs-purple');
        });

        it('맞는 행만 보여주고, 검색어를 지우면 모두 보여준다', async () => {
            const wrapper = renderSearch([{ name: 'Tom' }, { name: 'Mary' }]);

            await search(wrapper, 'mar');
            expect(readRows(wrapper.find('table'))).toEqual([['Mary']]);
            expect(wrapper.find('.vs-tv-toggle').text()).toBe('1 / 2 items');

            await search(wrapper, 'x');
            expect(readRows(wrapper.find('table'))).toEqual([['No results']]);

            await search(wrapper, '');
            expect(readRows(wrapper.find('table'))).toEqual([['Tom'], ['Mary']]);
        });

        it('대소문자 구분과 정규식을 켤 수 있다', async () => {
            const wrapper = renderSearch(['Tom', 'tom', 'Tim']);
            const [caseSensitive, regex] = wrapper.findAll('.vs-search-input-toggles input');

            await regex!.trigger('click');
            await search(wrapper, '^t.m$');
            expect(readRows(wrapper.find('table'))).toEqual([['Tom'], ['tom'], ['Tim']]);

            await caseSensitive!.trigger('click');
            await vi.advanceTimersByTimeAsync(500);
            expect(readRows(wrapper.find('table'))).toEqual([['tom']]);
        });

        it('아직 보여주지 않은 행과 접힌 중첩 표에서도 찾는다', async () => {
            const items = Array.from({ length: 700 }, (_, index) => ({ id: index, tags: { list: [`tag-${index}-`] } }));
            const wrapper = renderSearch(items, [{ path: '[].tags', open: false }]);

            await search(wrapper, 'tag-650-');

            expect(readRows(wrapper.find('table')).map(([id]) => id)).toEqual(['650']);
        });

        it('검색 결과도 showMore만큼 나눠서 보여준다', async () => {
            const wrapper = renderSearch(['a1', 'a2', 'b', 'a3'], [{ path: '', showMore: 2 }]);

            await search(wrapper, 'a');

            expect(readRows(wrapper.find('table'))).toEqual([['a1'], ['a2'], ['Show more (1)']]);
        });

        it('검색하면 접힌 표를 펼치고, 데이터가 바뀌는 것만으로는 다시 펼치지 않는다', async () => {
            const wrapper = renderSearch(['a'], [{ path: '', open: false }]);
            const toggle = wrapper.find('.vs-tv-toggle');

            await search(wrapper, 'a');
            expect(toggle.attributes('aria-expanded')).toBe('true');

            await toggle.trigger('click');
            await wrapper.setProps({ value: ['a', 'aa'] });
            expect(toggle.attributes('aria-expanded')).toBe('false');
        });

        it('걸러진 뒤에도 원래 행을 복사하고, 결과가 없는 행도 버튼 열까지 채운다', async () => {
            const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
            vi.stubGlobal('navigator', { clipboard: { writeText } });
            const wrapper = renderSearch([{ name: 'Tom' }, { name: 'Mary' }], [{ path: '[1]', copy: true }]);

            await search(wrapper, 'mar');
            await wrapper.find('.vs-tv-copy').trigger('click');
            expect(writeText).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ name: 'Mary' }, null, 2));

            await search(wrapper, 'x');
            expect(wrapper.find('tbody td').attributes('colspan')).toBe('2');
            vi.unstubAllGlobals();
        });

        it('걸러진 뒤에도 actions에 원래 행을 넘긴다', async () => {
            const wrapper = mount(VsTableViewer, {
                props: { value: [{ name: 'Tom' }, { name: 'Mary' }], options: [{ path: '', search: true }] },
                slots: {
                    actions: ({ value, path }: VsTableViewerPathArgs) => h('i', `${value.name} ${path.join('.')}`),
                },
            });

            await search(wrapper, 'mar');

            expect(wrapper.findAll('i').map((element) => element.text())).toEqual(['Mary .[1]']);
        });

        it('걸러진 뒤에도 행마다 중첩 표의 접힘 상태를 유지한다', async () => {
            const wrapper = renderSearch([{ v: ['a'] }, { v: ['b'] }]);

            await wrapper.findAll('.vs-tv-toggle')[2]!.trigger('click');
            await search(wrapper, 'b');

            expect(wrapper.findAll('.vs-tv-toggle')[1]!.attributes('aria-expanded')).toBe('false');
        });
    });

    it('openDepth, showMore, nestedShowMore prop을 적용한다', () => {
        const value = [[1, 2, 3], [[1]], [1]];
        const wrapper = mount(VsTableViewer, { props: { value, openDepth: 2, showMore: 2, nestedShowMore: 1 } });

        expect(wrapper.findAll('.vs-tv-toggle').map((el) => el.attributes('aria-expanded'))).toEqual([
            'true',
            'true',
            'true',
            'false',
        ]);
        expect(wrapper.findAll('.vs-tv-more').map((el) => el.text())).toEqual(['Show more (2)', 'Show more (1)']);
    });

    it('styleSet의 $header, $key, $cell을 적용한다', () => {
        const styleSet = { $header: { color: 'red' }, $key: { color: 'green' }, $cell: { color: 'blue' } };
        const wrapper = mount(VsTableViewer, { props: { value: [{ a: { b: 1 } }], styleSet } });

        wrapper.findAll('.vs-tv-header').forEach((el) => expect(el.attributes('style')).toContain('red'));
        wrapper.findAll('.vs-tv-key').forEach((el) => expect(el.attributes('style')).toContain('green'));
        wrapper.findAll('.vs-tv-cell').forEach((el) => expect(el.attributes('style')).toContain('blue'));
    });

    it('createVsTableViewer로 전역 등록한다', () => {
        const wrapper = mount(
            { template: '<vs-table-viewer :value="1" />' },
            { global: { plugins: [createVsTableViewer()] } },
        );

        expect(wrapper.find('.vs-table-viewer').text()).toBe('1');
    });
});
