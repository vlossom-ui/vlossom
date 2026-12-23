import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';
import VsTextarea from './../VsTextarea.vue';

describe('VsTextarea', () => {
    describe('emptyValue', () => {
        it('emptyValue가 null이면 null modelValue를 마운트 시 바꾸지 않는다', async () => {
            // given, when
            const wrapper = mount(VsTextarea, {
                props: { modelValue: null, emptyValue: null },
            });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.find('textarea').element.value).toBe('');
        });

        it('입력값을 모두 지우면 emptyValue를 emit한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: { modelValue: 'a', emptyValue: null },
            });

            // when
            await wrapper.find('textarea').setValue('');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([null]);
        });

        it('clear 시 emptyValue로 초기화된다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: { modelValue: 'a', emptyValue: null },
            });

            // when
            wrapper.vm.clear();

            // then
            expect(wrapper.vm.inputValue).toBe(null);
        });

        it('required일 때 emptyValue는 빈 값으로 검증된다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: { modelValue: null, emptyValue: null, required: true },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });
    });

    describe('v-model', () => {
        it('textarea 값 변경 시 update:modelValue 이벤트가 emit되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: '',
                },
            });

            // when
            const textarea = wrapper.find('textarea');
            await textarea.setValue('new value');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['new value']);
        });

        it('modelValue의 타입이 string이 아니면 string 타입으로 가공해준다', () => {
            // given, when
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: 123 as any,
                },
            });

            // then
            const textarea = wrapper.find('textarea');
            expect(textarea.element.value).toBe('123');
        });

        it('modelValue에 null을 할당하면 빈 문자열로 가공해준다', () => {
            // given, when
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: null as any,
                },
            });

            // then
            const textarea = wrapper.find('textarea');
            expect(textarea.element.value).toBe('');
        });

        it('빈 문자열이 입력되면 빈 문자열을 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: 'some text',
                },
            });

            // when
            const textarea = wrapper.find('textarea');
            await textarea.setValue('');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['']);
        });
    });

    describe('props', () => {
        it('disabled prop이 true일 때 vs-disabled 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    disabled: true,
                },
            });

            // then
            const vsTextarea = wrapper.find('.vs-textarea');
            expect(vsTextarea.classes()).toContain('vs-disabled');
        });

        it('readonly prop이 true일 때 vs-readonly 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    readonly: true,
                },
            });

            // then
            const vsTextarea = wrapper.find('.vs-textarea');
            expect(vsTextarea.classes()).toContain('vs-readonly');
        });

        it('disabled나 readonly가 아닐 때 vs-focus-visible 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    disabled: false,
                    readonly: false,
                },
            });

            // then
            const vsTextarea = wrapper.find('.vs-textarea');
            expect(vsTextarea.classes()).toContain('vs-focus-visible');
        });

        it('placeholder를 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    placeholder: 'Enter text here',
                },
            });

            // then
            const textarea = wrapper.find('textarea');
            expect(textarea.attributes('placeholder')).toBe('Enter text here');
        });

        it('disabled 상태를 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    disabled: true,
                },
            });

            // then
            const textarea = wrapper.find('textarea');
            expect(textarea.attributes('disabled')).toBeDefined();
        });

        it('readonly 상태를 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    readonly: true,
                },
            });

            // then
            const textarea = wrapper.find('textarea');
            expect(textarea.attributes('readonly')).toBeDefined();
        });

        it('required 상태를 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    required: true,
                },
            });

            // then
            const textarea = wrapper.find('textarea');
            expect(textarea.attributes('aria-required')).toBe('true');
        });

        it('autocomplete을 설정할 수 있다', () => {
            // given
            const wrapperOff = mount(VsTextarea, {
                props: {
                    autocomplete: false,
                },
            });
            const wrapperOn = mount(VsTextarea, {
                props: {
                    autocomplete: true,
                },
            });

            // then
            expect(wrapperOff.find('textarea').attributes('autocomplete')).toBe('off');
            expect(wrapperOn.find('textarea').attributes('autocomplete')).toBe('on');
        });

        it('name을 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    name: 'description',
                },
            });

            // then
            const textarea = wrapper.find('textarea');
            expect(textarea.attributes('name')).toBe('description');
        });
    });

    describe('focusPlaceholder', () => {
        it('포커스 상태에 따라 placeholder가 focusPlaceholder로 전환되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    placeholder: 'blur placeholder',
                    focusPlaceholder: 'focus placeholder',
                },
                attachTo: document.body,
            });
            const textarea = wrapper.find('textarea');

            // then: 포커스 전에는 placeholder가 노출된다
            expect(textarea.attributes('placeholder')).toBe('blur placeholder');

            // when: 포커스되면 focusPlaceholder로 전환된다
            await textarea.trigger('focus');

            // then
            expect(textarea.attributes('placeholder')).toBe('focus placeholder');

            // when: 포커스가 해제되면 다시 placeholder로 돌아온다
            await textarea.trigger('blur');

            // then
            expect(textarea.attributes('placeholder')).toBe('blur placeholder');

            // cleanup
            wrapper.unmount();
        });
    });

    describe('state', () => {
        it('state를 error로 설정하면 vs-state-error 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    state: 'error',
                },
            });

            // then
            const vsTextarea = wrapper.find('.vs-textarea');
            expect(vsTextarea.classes()).toContain('vs-state-error');
        });

        it('state를 warning으로 설정하면 vs-state-warning 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    state: 'warning',
                },
            });

            // then
            const vsTextarea = wrapper.find('.vs-textarea');
            expect(vsTextarea.classes()).toContain('vs-state-warning');
        });

        it('state를 success로 설정하면 vs-state-success 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    state: 'success',
                },
            });

            // then
            const vsTextarea = wrapper.find('.vs-textarea');
            expect(vsTextarea.classes()).toContain('vs-state-success');
        });
    });

    describe('validation (rules)', () => {
        it('required 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    required: true,
                    modelValue: '',
                },
            });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.length).toBeGreaterThan(0);
            expect(wrapper.vm.computedMessages[0].state).toBe('error');
            expect(wrapper.vm.computedMessages[0].text).toBe('Required');
            expect(wrapper.vm.shake).toBe(true);
        });

        it('max 길이 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    max: 5,
                    modelValue: '123456',
                },
            });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.length).toBeGreaterThan(0);
            expect(wrapper.vm.computedMessages[0].state).toBe('error');
            expect(wrapper.vm.computedMessages[0].text).toBe('Max length: 5');
            expect(wrapper.vm.shake).toBe(true);
        });

        it('required가 아니면 값이 비어 있을 때 min/max 검사를 하지 않는다', async () => {
            // given
            const wrapper = mount(VsTextarea, { props: { min: 3, max: 5, modelValue: '' } });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(true);
            expect(wrapper.vm.computedMessages.map(({ text }) => text)).toEqual([]);
        });

        it('required이면서 값이 비어 있으면 required 메시지만 표시한다', async () => {
            // given
            const wrapper = mount(VsTextarea, { props: { required: true, min: 3, modelValue: '' } });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.map(({ text }) => text)).toEqual(['Required']);
        });

        it('min 길이 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    min: 3,
                    modelValue: 'ab',
                },
            });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.length).toBeGreaterThan(0);
            expect(wrapper.vm.computedMessages[0].state).toBe('error');
            expect(wrapper.vm.computedMessages[0].text).toBe('Min length: 3');
            expect(wrapper.vm.shake).toBe(true);
        });

        it('validation 성공 시 메시지가 없고 에러 상태가 아니어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    required: true,
                    min: 2,
                    max: 10,
                    modelValue: 'valid',
                },
            });

            // when
            const isValid = await wrapper.vm.validate();

            // then
            expect(isValid).toBe(true);
            expect(wrapper.vm.shake).toBe(false);
        });

        it('custom rule 적용 시 메시지가 올바르게 표시되어야 한다', async () => {
            // given
            const customRule = (value: string | null) => {
                if (value === 'test') {
                    return 'custom error message';
                }
                return '';
            };

            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: 'test',
                    rules: [customRule],
                },
            });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.length).toBeGreaterThan(0);
            expect(wrapper.vm.computedMessages[0].state).toBe('error');
            expect(wrapper.vm.computedMessages[0].text).toBe('custom error message');
            expect(wrapper.vm.shake).toBe(true);
        });
    });

    describe('validate() 메서드', () => {
        it('valid할 때 validate 함수를 호출하면 true를 반환한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    required: true,
                    modelValue: 'test',
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(true);
        });

        it('invalid할 때 validate 함수를 호출하면 false를 반환한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    required: true,
                    modelValue: '',
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });
    });

    describe('v-model modifiers', () => {
        it('upper modifier가 있을 때 사용자 입력이 대문자로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: '',
                    modelModifiers: { upper: true },
                },
            });

            // when
            const textarea = wrapper.find('textarea');
            await textarea.setValue('hello world');

            // then
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['HELLO WORLD']);
        });

        it('lower modifier가 있을 때 사용자 입력이 소문자로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: '',
                    modelModifiers: { lower: true },
                },
            });

            // when
            const textarea = wrapper.find('textarea');
            await textarea.setValue('HELLO WORLD');

            // then
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['hello world']);
        });

        it('capitalize modifier가 있을 때 사용자 입력의 첫 글자가 대문자로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: '',
                    modelModifiers: { capitalize: true },
                },
            });

            // when
            const textarea = wrapper.find('textarea');
            await textarea.setValue('hello');

            // then
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Hello']);
        });
    });

    describe('이벤트 emit', () => {
        it('textarea에 focus 이벤트가 발생하면 focus 이벤트를 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                attachTo: document.body,
            });
            const textarea = wrapper.find('textarea');

            // when
            await textarea.trigger('focus');

            // then
            const focusEvents = wrapper.emitted('focus');
            expect(focusEvents).toBeTruthy();
            expect(focusEvents?.length).toBe(1);
            expect(focusEvents?.[0][0]).toBeInstanceOf(FocusEvent);

            // cleanup
            wrapper.unmount();
        });

        it('textarea에 blur 이벤트가 발생하면 blur 이벤트를 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                attachTo: document.body,
            });
            const textarea = wrapper.find('textarea');

            // when
            await textarea.trigger('focus');
            await textarea.trigger('blur');

            // then
            const blurEvents = wrapper.emitted('blur');
            expect(blurEvents).toBeTruthy();
            expect(blurEvents?.length).toBe(1);
            expect(blurEvents?.[0][0]).toBeInstanceOf(FocusEvent);

            // cleanup
            wrapper.unmount();
        });

        it('disabled 상태에서는 focus/blur 이벤트가 발생하지 않아야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    disabled: true,
                },
                attachTo: document.body,
            });
            const textarea = wrapper.find('textarea');

            // when
            await textarea.trigger('focus');
            await textarea.trigger('blur');

            // then
            expect(wrapper.emitted('focus')).toBeUndefined();
            expect(wrapper.emitted('blur')).toBeUndefined();

            // cleanup
            wrapper.unmount();
        });

        it('readonly 상태에서는 focus/blur 이벤트를 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    readonly: true,
                },
                attachTo: document.body,
            });
            const textarea = wrapper.find('textarea');

            // when
            await textarea.trigger('focus');
            await textarea.trigger('blur');

            // then
            expect(wrapper.emitted('focus')).toBeTruthy();
            expect(wrapper.emitted('blur')).toBeTruthy();

            // cleanup
            wrapper.unmount();
        });

        it('focus() 메서드 호출 시에도 네이티브 focus 이벤트가 발생하여 focus 이벤트를 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                attachTo: document.body,
            });

            // when
            wrapper.vm.focus();
            await wrapper.vm.$nextTick();

            // then
            const focusEvents = wrapper.emitted('focus');
            expect(focusEvents).toBeTruthy();
            expect(focusEvents?.length).toBe(1);

            // cleanup
            wrapper.unmount();
        });

        it('blur() 메서드 호출 시에도 네이티브 blur 이벤트가 발생하여 blur 이벤트를 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                attachTo: document.body,
            });
            wrapper.vm.focus();
            await wrapper.vm.$nextTick();

            // when
            wrapper.vm.blur();
            await wrapper.vm.$nextTick();

            // then
            const blurEvents = wrapper.emitted('blur');
            expect(blurEvents).toBeTruthy();
            expect(blurEvents?.length).toBe(1);

            // cleanup
            wrapper.unmount();
        });
    });

    describe('focus/blur/select 메서드', () => {
        it('focus() 메서드 호출 시 textarea element에 focus가 적용되어야 한다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                attachTo: document.body,
            });
            const textarea = wrapper.find('textarea').element;

            // when
            wrapper.vm.focus();

            // then
            expect(document.activeElement).toBe(textarea);

            // cleanup
            wrapper.unmount();
        });

        it('blur() 메서드 호출 시 textarea element에서 focus가 해제되어야 한다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                attachTo: document.body,
            });
            const textarea = wrapper.find('textarea').element;
            wrapper.vm.focus();

            // when
            wrapper.vm.blur();

            // then
            expect(document.activeElement).not.toBe(textarea);

            // cleanup
            wrapper.unmount();
        });

        it('select() 메서드 호출 시 textarea의 텍스트가 선택되어야 한다', () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: 'test value',
                },
                attachTo: document.body,
            });
            const textarea = wrapper.find('textarea').element;

            // when
            wrapper.vm.select();

            // then
            expect(textarea.selectionStart).toBe(0);
            expect(textarea.selectionEnd).toBe(textarea.value.length);

            // cleanup
            wrapper.unmount();
        });
    });

    describe('외부에서 modelValue 변경 시 convertValue 적용', () => {
        it('외부에서 문자열을 전달하면 그대로 유지되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: '',
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'new text' });

            // then
            const textarea = wrapper.find('textarea');
            expect(wrapper.vm.inputValue).toBe('new text');
            expect(textarea.element.value).toBe('new text');
        });

        it('외부에서 null을 전달하면 빈 문자열로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: 'some text',
                },
            });

            // when
            await wrapper.setProps({ modelValue: null as any });

            // then
            expect(wrapper.vm.inputValue).toBe('');
        });

        it('외부에서 빈 문자열을 전달하면 빈 문자열로 유지되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: 'some text',
                },
            });

            // when
            await wrapper.setProps({ modelValue: '' });

            // then
            expect(wrapper.vm.inputValue).toBe('');
        });

        it('upper modifier가 있을 때 외부에서 소문자를 전달하면 대문자로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: '',
                    modelModifiers: { upper: true },
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'hello world' });

            // then
            expect(wrapper.vm.inputValue).toBe('HELLO WORLD');
        });

        it('lower modifier가 있을 때 외부에서 대문자를 전달하면 소문자로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: '',
                    modelModifiers: { lower: true },
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'HELLO WORLD' });

            // then
            expect(wrapper.vm.inputValue).toBe('hello world');
        });

        it('capitalize modifier가 있을 때 외부에서 소문자를 전달하면 첫 글자가 대문자로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: '',
                    modelModifiers: { capitalize: true },
                },
            });

            // when
            await wrapper.setProps({ modelValue: 'hello' });

            // then
            expect(wrapper.vm.inputValue).toBe('Hello');
        });

        it('외부에서 숫자를 전달하면 문자열로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: '',
                },
            });

            // when
            await wrapper.setProps({ modelValue: 999 as any });

            // then
            expect(wrapper.vm.inputValue).toBe('999');
            expect(typeof wrapper.vm.inputValue).toBe('string');
        });
    });

    describe('clear', () => {
        it('clear 함수를 호출하면 값을 초기화하고 clear 이벤트에 이전 값을 전달해야 한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: {
                    modelValue: 'test value',
                    'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
                },
            });

            // when
            wrapper.vm.clear();
            await wrapper.vm.$nextTick();

            // then
            expect(wrapper.props('modelValue')).toBe('');
            expect(wrapper.emitted('clear')?.[0]).toEqual(['test value']);
        });
    });

    describe('slots', () => {
        it('header, footer 슬롯이 없으면 렌더링되지 않는다', () => {
            // given, when
            const wrapper = mount(VsTextarea);

            // then
            expect(wrapper.find('.vs-textarea-header').exists()).toBe(false);
            expect(wrapper.find('.vs-textarea-footer').exists()).toBe(false);
        });

        it('header, footer 슬롯이 textarea 앞뒤에 렌더링된다', () => {
            // given, when
            const wrapper = mount(VsTextarea, {
                slots: {
                    header: '<span class="my-header">header</span>',
                    footer: '<button class="my-footer">footer</button>',
                },
            });

            // then
            const children = Array.from(wrapper.find('.vs-textarea').element.children);
            expect(children.map((el) => el.className || el.tagName)).toEqual([
                'vs-textarea-header',
                'TEXTAREA',
                'vs-textarea-footer',
            ]);
            expect(wrapper.find('.my-header').exists()).toBe(true);
            expect(wrapper.find('.my-footer').exists()).toBe(true);
        });
    });

    describe('native value 동기화', () => {
        it('정규화 결과가 기존 값과 같아도 native value를 값에 맞추고 캐럿을 유지한다', async () => {
            // given
            const wrapper = mount(VsTextarea, {
                props: { modelValue: 'ABC', modelModifiers: { upper: true } },
                attachTo: document.body,
            });
            const input = wrapper.find('textarea');
            input.element.focus();

            // when
            input.element.value = 'aBC';
            input.element.setSelectionRange(1, 1);
            await input.trigger('input');

            // then
            expect(input.element.value).toBe('ABC');
            expect(input.element.selectionStart).toBe(1);
            wrapper.unmount();
        });

        it('IME 조합 중에는 덮어쓰지 않고 조합이 끝나면 맞춘다', async () => {
            // given
            const wrapper = mount(VsTextarea, { props: { modelValue: '', modelModifiers: { upper: true } } });
            const input = wrapper.find('textarea');

            // when
            await input.trigger('compositionstart');
            await input.setValue('ka');

            // then
            expect(wrapper.vm.inputValue).toBe('KA');
            expect(input.element.value).toBe('ka');

            // when
            await input.trigger('compositionend');

            // then
            expect(input.element.value).toBe('KA');
        });

        it('조합 중에 clear()하면 텍스트를 지운다', async () => {
            // given
            const wrapper = mount(VsTextarea);
            const input = wrapper.find('textarea');
            await input.trigger('compositionstart');
            await input.setValue('ka');

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(input.element.value).toBe('');
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const rejectBad = (v: unknown) => (v === 'bad' ? 'bad' : '');

        function mountRecorded(modelValue: unknown) {
            // mount 중에 emit되는 시점에는 wrapper가 아직 없어서 한 tick 미룬다
            const recorder = createEventRecorder((value) =>
                nextTick(() => wrapper.setProps({ modelValue: value as string })),
            );
            const wrapper = mount(VsTextarea, {
                props: { modelValue: modelValue as string, rules: [rejectBad], ...recorder.listeners },
            });
            return { wrapper, recorder };
        }

        it('정규화가 필요 없는 초기값으로 mount하면 update:valid만 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded('a');
            await settle();

            // then
            expect(recorder.take()).toEqual([['update:valid', true]]);
        });

        it('정규화가 필요한 초기값으로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded(null);
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', ''],
                ['change', ''],
            ]);
        });

        it('사용자가 입력하면 update:modelValue, update:changed, change 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('a');
            await settle();
            recorder.take();

            // when
            await wrapper.find('textarea').setValue('b');
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'b'],
                ['update:changed', true],
                ['change', 'b'],
            ]);
        });

        it('외부에서 정규화가 필요 없는 modelValue가 들어오면 update:modelValue 없이 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('a');
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: 'b' });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:changed', true],
                ['change', 'b'],
            ]);
        });

        it('외부에서 정규화가 필요한 modelValue가 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('a');
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: null as unknown as string });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', ''],
                ['update:changed', true],
                ['change', ''],
            ]);
        });

        it('clear()는 clear를 먼저 emit한 뒤 값 변경 이벤트를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('bad');
            await settle();
            recorder.take();

            // when
            wrapper.vm.clear();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['clear', 'bad'],
                ['update:modelValue', ''],
                ['update:valid', true],
                ['update:changed', true],
                ['change', ''],
            ]);
        });

        it('reset()은 초기값으로 되돌리며 change를 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('a');
            await settle();
            await wrapper.find('textarea').setValue('bad');
            await settle();
            recorder.take();

            // when
            wrapper.vm.reset();
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 'a'],
                ['update:valid', true],
                ['update:changed', false],
                ['change', 'a'],
            ]);
        });

        it('validate()는 이벤트를 emit하지 않는다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('bad');
            await settle();
            recorder.take();

            // when
            const result = await wrapper.vm.validate();
            await settle();

            // then
            expect(result).toBe(false);
            expect(recorder.take()).toEqual([]);
        });

        it('messages 함수가 reject해도 처리되지 않은 rejection이 생기지 않는다', async () => {
            // vitest가 처리되지 않은 rejection을 실행 실패로 집계하지 않도록 잠시 리스너를 바꿔 직접 수집한다
            const originalListeners = process.listeners('unhandledRejection');
            process.removeAllListeners('unhandledRejection');
            const unhandled: unknown[] = [];
            process.on('unhandledRejection', (reason) => unhandled.push(reason));

            try {
                // given, when
                mount(VsTextarea, { props: { messages: [() => Promise.reject(new Error('failed'))] } });
                await settle();
                await new Promise((resolve) => setTimeout(resolve));

                // then
                expect(unhandled).toEqual([]);
            } finally {
                process.removeAllListeners('unhandledRejection');
                originalListeners.forEach((listener) => process.on('unhandledRejection', listener));
            }
        });
    });

    describe('명세: FormData', () => {
        let form: HTMLFormElement;

        beforeEach(() => {
            form = document.createElement('form');
            document.body.appendChild(form);
        });

        afterEach(() => {
            form.remove();
        });

        it('name이 있으면 값이 FormData에 들어간다', async () => {
            // given
            const wrapper = mount(VsTextarea, { props: { name: 'memo', modelValue: 'a' }, attachTo: form });

            // when
            await wrapper.find('textarea').setValue('hello');

            // then
            expect(getFormEntries(form)).toEqual([['memo', 'hello']]);
            wrapper.unmount();
        });

        it('disabled이면 FormData에서 빠진다', () => {
            // given, when
            const wrapper = mount(VsTextarea, {
                props: { name: 'memo', modelValue: 'hello', disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });
    });
});
