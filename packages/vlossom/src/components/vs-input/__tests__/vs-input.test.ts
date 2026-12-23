import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { h, nextTick } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { createEventRecorder, getFormEntries, settle } from '@/test/input-event-recorder';
import VsForm from '@/components/vs-form/VsForm.vue';
import VsInput from './../VsInput.vue';

describe('VsInput', () => {
    describe('emptyValue', () => {
        it('text 타입에서 emptyValue가 null이면 null modelValue를 마운트 시 바꾸지 않는다', async () => {
            // given, when
            const wrapper = mount(VsInput, {
                props: { modelValue: null, emptyValue: null },
            });
            await nextTick();

            // then
            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.find('input').element.value).toBe('');
        });

        it('입력값을 모두 지우면 emptyValue를 emit한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: { modelValue: 'a', emptyValue: null },
            });

            // when
            await wrapper.find('input').setValue('');

            // then
            expect(wrapper.emitted('update:modelValue')?.slice(-1)[0]).toEqual([null]);
        });

        it('clear 시 emptyValue로 초기화된다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: { modelValue: 'a', emptyValue: null },
            });

            // when
            wrapper.vm.clear();

            // then
            expect(wrapper.vm.inputValue).toBe(null);
        });

        it('emptyValue는 input에 표시되지 않는다', async () => {
            // given, when
            const wrapper = mount(VsInput, {
                props: { modelValue: 'N/A', emptyValue: 'N/A' },
            });
            await nextTick();

            // then
            expect(wrapper.find('input').element.value).toBe('');
        });

        it('required일 때 emptyValue는 빈 값으로 검증된다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: { modelValue: null, emptyValue: null, required: true },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });
    });

    describe('number 타입 빈 값', () => {
        it('required일 때 값이 비어 있으면 검증에 실패한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: { type: 'number', modelValue: null, required: true },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });

        it('값이 0이면 clear 버튼을 렌더링한다', () => {
            // given, when
            const wrapper = mount(VsInput, {
                props: { type: 'number', modelValue: 0 },
            });

            // then
            expect(wrapper.find('.vs-clear-button').exists()).toBe(true);
        });
    });

    describe('v-model', () => {
        it('input 값 변경 시 update:modelValue 이벤트가 emit되어야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    modelValue: '',
                },
            });

            // when
            const input = wrapper.find('input');
            await input.setValue('new value');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['new value']);
        });

        it('modelValue의 타입이 string이 아니면 string 타입으로 가공해준다', () => {
            // given, when
            const wrapper = mount(VsInput, {
                props: {
                    modelValue: 123,
                },
            });

            // then
            const input = wrapper.find('input');
            expect(input.element.value).toBe('123');
        });

        it('modelValue에 null을 할당하면 빈 문자열로 가공해준다', () => {
            // given, when
            const wrapper = mount(VsInput, {
                props: {
                    modelValue: null,
                },
            });

            // then
            const input = wrapper.find('input');
            expect(input.element.value).toBe('');
        });
    });

    describe('props', () => {
        it('disabled prop이 true일 때 vs-disabled 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    disabled: true,
                },
            });

            // then
            const vsInput = wrapper.find('.vs-input');
            expect(vsInput.classes()).toContain('vs-disabled');
        });

        it('readonly prop이 true일 때 vs-readonly 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    readonly: true,
                },
            });

            // then
            const vsInput = wrapper.find('.vs-input');
            expect(vsInput.classes()).toContain('vs-readonly');
        });

        it('disabled나 readonly가 아닐 때 vs-focus-visible 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    disabled: false,
                    readonly: false,
                },
            });

            // then
            const vsInput = wrapper.find('.vs-input');
            expect(vsInput.classes()).toContain('vs-focus-visible');
        });

        it('placeholder를 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    placeholder: 'Enter text here',
                },
            });

            // then
            const input = wrapper.find('input');
            expect(input.attributes('placeholder')).toBe('Enter text here');
        });

        it('name을 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    name: 'username',
                },
            });

            // then
            const input = wrapper.find('input');
            expect(input.attributes('name')).toBe('username');
        });

        it('required 상태를 설정할 수 있다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    required: true,
                },
            });

            // then
            const input = wrapper.find('input');
            expect(input.attributes('aria-required')).toBe('true');
        });

        it('autocomplete을 설정할 수 있다', () => {
            // given
            const wrapperOff = mount(VsInput, {
                props: {
                    autocomplete: false,
                },
            });
            const wrapperOn = mount(VsInput, {
                props: {
                    autocomplete: true,
                },
            });

            // then
            expect(wrapperOff.find('input').attributes('autocomplete')).toBe('off');
            expect(wrapperOn.find('input').attributes('autocomplete')).toBe('on');
        });
    });

    describe('focusPlaceholder', () => {
        it('focus 시에는 focusPlaceholder를, blur 시에는 placeholder를 보여줘야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    placeholder: 'Enter text',
                    focusPlaceholder: 'Type a keyword...',
                },
                attachTo: document.body,
            });
            const input = wrapper.find('input');

            // then (포커스 전에는 placeholder를 보여준다)
            expect(input.attributes('placeholder')).toBe('Enter text');

            // when (focus)
            await input.trigger('focus');

            // then (포커스 중에는 focusPlaceholder를 보여준다)
            expect(input.attributes('placeholder')).toBe('Type a keyword...');

            // when (blur)
            await input.trigger('blur');

            // then (포커스가 해제되면 다시 placeholder로 되돌아간다)
            expect(input.attributes('placeholder')).toBe('Enter text');

            // cleanup
            wrapper.unmount();
        });
    });

    describe('state', () => {
        it('state를 error로 설정하면 vs-state-error 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    state: 'error',
                },
            });

            // then
            const vsInput = wrapper.find('.vs-input');
            expect(vsInput.classes()).toContain('vs-state-error');
        });

        it('state를 warning으로 설정하면 vs-state-warning 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    state: 'warning',
                },
            });

            // then
            const vsInput = wrapper.find('.vs-input');
            expect(vsInput.classes()).toContain('vs-state-warning');
        });

        it('state를 success로 설정하면 vs-state-success 클래스가 추가되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    state: 'success',
                },
            });

            // then
            const vsInput = wrapper.find('.vs-input');
            expect(vsInput.classes()).toContain('vs-state-success');
        });
    });

    describe('validation (rules)', () => {
        it('required 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsInput, {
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

        it('validation 성공 시 메시지가 없고 에러 상태가 아니어야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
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
            const customRule = (value: string | number | null) => {
                if (value === 'test') {
                    return 'custom error message';
                }
                return '';
            };

            const wrapper = mount(VsInput, {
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
            const wrapper = mount(VsInput, {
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
            const wrapper = mount(VsInput, {
                props: {
                    required: true,
                    modelValue: '',
                },
            });

            // then
            expect(await wrapper.vm.validate()).toBe(false);
        });

        it('async rule이 대기 중이면 결과가 나올 때까지 기다린 뒤 반환한다 (#764)', async () => {
            // given
            const resolvers: Record<string, (message: string) => void> = {};
            const asyncRule = (value: unknown) =>
                new Promise<string>((resolve) => {
                    resolvers[String(value)] = resolve;
                });
            const wrapper = mount(VsInput, {
                props: { modelValue: 'admin', rules: [asyncRule] },
            });
            await nextTick();

            // when: value changes right before validate, while the old check is still pending
            await wrapper.setProps({ modelValue: 'admin2' });
            let result: boolean | undefined;
            wrapper.vm.validate().then((value: boolean) => (result = value));
            resolvers['admin']('Already taken');
            await flushPromises();

            // then: stale result ignored, still waiting for the latest check
            expect(result).toBeUndefined();
            resolvers['admin2']('Already taken');
            await flushPromises();
            expect(result).toBe(false);
        });
    });

    describe('clear() 메서드', () => {
        it('clear 메서드 호출 시 input 값이 초기화되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    modelValue: 'test value',
                },
            });

            // when
            wrapper.vm.clear();

            // then
            expect(wrapper.vm.inputValue).toBe('');
            expect(wrapper.emitted('clear')?.[0]).toEqual(['test value']);
        });
    });

    describe('type별 동작', () => {
        it('type이 number일 때 숫자 문자열을 숫자로 변환해야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'number',
                    modelValue: null,
                },
            });

            // when
            const input = wrapper.find('input');
            await input.setValue('123');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([123]);
        });

        it('type이 number이고 빈 문자열이 입력되면 null을 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'number',
                    modelValue: 123,
                },
            });

            // when
            const input = wrapper.find('input');
            await input.setValue('');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null]);
        });

        it('required가 아니면 값이 비어 있을 때 min/max 검사를 하지 않는다', async () => {
            // given
            const wrapper = mount(VsInput, { props: { min: 3, max: 5, modelValue: '' } });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(true);
            expect(wrapper.vm.computedMessages.map(({ text }) => text)).toEqual([]);
        });

        it('number 타입도 required가 아니면 값이 비어 있을 때 min 검사를 하지 않는다', async () => {
            // given
            const wrapper = mount(VsInput, { props: { type: 'number', min: 3, modelValue: null } });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(true);
            expect(wrapper.vm.computedMessages.map(({ text }) => text)).toEqual([]);
        });

        it('required이면서 값이 비어 있으면 required 메시지만 표시한다', async () => {
            // given
            const wrapper = mount(VsInput, { props: { required: true, min: 3, modelValue: '' } });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.map(({ text }) => text)).toEqual(['Required']);
        });

        it('number 타입에서 min이 0이면 음수를 막는다', async () => {
            // given
            const wrapper = mount(VsInput, { props: { type: 'number', min: 0, modelValue: -5 } });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.map(({ text }) => text)).toEqual(['Min value: 0']);
        });

        it('number 타입에서 음수 min도 검사한다', async () => {
            // given
            const wrapper = mount(VsInput, { props: { type: 'number', min: -10, modelValue: -11 } });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.map(({ text }) => text)).toEqual(['Min value: -10']);
        });

        it('number 타입에서 min을 지정하지 않으면 음수도 허용한다', async () => {
            // given
            const wrapper = mount(VsInput, { props: { type: 'number', modelValue: -5 } });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(true);
        });

        it('input type이 number가 아닐 때 max 길이 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'text',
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

        it('input type이 number가 아닐 때 min 길이 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'text',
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

        it('input type이 number 일 때 max 값 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'number',
                    max: 100,
                    modelValue: 150,
                },
            });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.length).toBeGreaterThan(0);
            expect(wrapper.vm.computedMessages[0].state).toBe('error');
            expect(wrapper.vm.computedMessages[0].text).toBe('Max value: 100');
            expect(wrapper.vm.shake).toBe(true);
        });

        it('input type이 number 일 때 min 값 체크가 가능하다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'number',
                    min: 10,
                    modelValue: 5,
                },
            });

            // when
            const isValid = await wrapper.vm.validate();
            await nextTick();

            // then
            expect(isValid).toBe(false);
            expect(wrapper.vm.computedMessages.length).toBeGreaterThan(0);
            expect(wrapper.vm.computedMessages[0].state).toBe('error');
            expect(wrapper.vm.computedMessages[0].text).toBe('Min value: 10');
            expect(wrapper.vm.shake).toBe(true);
        });
    });

    describe('clear 버튼', () => {
        it('noClear prop이 true이면 clear 버튼이 렌더링되지 않아야 한다', () => {
            // given, when
            const wrapper = mount(VsInput, {
                props: {
                    noClear: true,
                },
            });

            // then
            const clearButton = wrapper.find('.vs-clear-button');
            expect(clearButton.exists()).toBe(false);
        });

        it('readonly 상태일 때 clear 버튼이 렌더링되지 않아야 한다', () => {
            // given, when
            const wrapper = mount(VsInput, {
                props: {
                    readonly: true,
                    modelValue: 'test',
                },
            });

            // then
            const clearButton = wrapper.find('.vs-clear-button');
            expect(clearButton.exists()).toBe(false);
        });

        it('disabled 상태일 때 clear 버튼이 렌더링되지 않아야 한다', () => {
            // given, when
            const wrapper = mount(VsInput, {
                props: {
                    disabled: true,
                    modelValue: 'test',
                },
            });

            // then
            const clearButton = wrapper.find('.vs-clear-button');
            expect(clearButton.exists()).toBe(false);
        });

        it('clear 버튼 클릭 시 text type은 빈 문자열로 초기화되어야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'text',
                    modelValue: 'test value',
                },
            });

            // when
            const clearButton = wrapper.find('.vs-clear-button');
            await clearButton.trigger('click');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['']);
        });

        it('clear 버튼 클릭 시 number type은 null로 초기화되어야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'number',
                    modelValue: 123,
                },
            });

            // when
            const clearButton = wrapper.find('.vs-clear-button');
            await clearButton.trigger('click');

            // then
            expect(wrapper.emitted('update:modelValue')).toBeTruthy();
            expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null]);
        });
    });

    describe('focus/blur/select 메서드', () => {
        it('focus() 메서드 호출 시 input element에 focus가 적용되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                attachTo: document.body,
            });
            const input = wrapper.find('input').element;

            // when
            wrapper.vm.focus();

            // then
            expect(document.activeElement).toBe(input);

            // cleanup
            wrapper.unmount();
        });

        it('blur() 메서드 호출 시 input element에서 focus가 해제되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                attachTo: document.body,
            });
            const input = wrapper.find('input').element;
            wrapper.vm.focus();

            // when
            wrapper.vm.blur();

            // then
            expect(document.activeElement).not.toBe(input);

            // cleanup
            wrapper.unmount();
        });

        it('select() 메서드 호출 시 input의 텍스트가 선택되어야 한다', () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    modelValue: 'test value',
                },
                attachTo: document.body,
            });
            const input = wrapper.find('input').element;

            // when
            wrapper.vm.select();

            // then
            expect(input.selectionStart).toBe(0);
            expect(input.selectionEnd).toBe(input.value.length);

            // cleanup
            wrapper.unmount();
        });
    });

    describe('이벤트 emit', () => {
        it('input에 focus 이벤트가 발생하면 focus 이벤트를 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                attachTo: document.body,
            });
            const input = wrapper.find('input');

            // when
            await input.trigger('focus');

            // then
            const focusEvents = wrapper.emitted('focus');
            expect(focusEvents).toBeTruthy();
            expect(focusEvents?.length).toBe(1);
            expect(focusEvents?.[0][0]).toBeInstanceOf(FocusEvent);

            // cleanup
            wrapper.unmount();
        });

        it('input에 blur 이벤트가 발생하면 blur 이벤트를 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                attachTo: document.body,
            });
            const input = wrapper.find('input');

            // when
            await input.trigger('focus');
            await input.trigger('blur');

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
            const wrapper = mount(VsInput, {
                props: {
                    disabled: true,
                },
                attachTo: document.body,
            });
            const input = wrapper.find('input');

            // when
            await input.trigger('focus');
            await input.trigger('blur');

            // then
            expect(wrapper.emitted('focus')).toBeUndefined();
            expect(wrapper.emitted('blur')).toBeUndefined();

            // cleanup
            wrapper.unmount();
        });

        it('readonly 상태에서는 focus/blur 이벤트를 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    readonly: true,
                },
                attachTo: document.body,
            });
            const input = wrapper.find('input');

            // when
            await input.trigger('focus');
            await input.trigger('blur');

            // then
            expect(wrapper.emitted('focus')).toBeTruthy();
            expect(wrapper.emitted('blur')).toBeTruthy();

            // cleanup
            wrapper.unmount();
        });

        it('focus() 메서드 호출 시에도 네이티브 focus 이벤트가 발생하여 focus 이벤트를 emit해야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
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
            const wrapper = mount(VsInput, {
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

    describe('외부에서 modelValue 변경 시 convertValue 적용', () => {
        it('type이 number일 때 외부에서 문자열을 전달하면 숫자로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'number',
                    modelValue: 0,
                },
            });

            // when
            await wrapper.setProps({ modelValue: '456' });

            // then
            const input = wrapper.find('input');
            expect(wrapper.vm.inputValue).toBe(456);
            expect(input.element.value).toBe('456');
        });

        it('type이 number일 때 외부에서 null을 전달하면 null로 유지되어야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'number',
                    modelValue: 123,
                },
            });

            // when
            await wrapper.setProps({ modelValue: null });

            // then
            expect(wrapper.vm.inputValue).toBe(null);
        });

        it('type이 number일 때 외부에서 빈 문자열을 전달하면 null로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'number',
                    modelValue: 123,
                },
            });

            // when
            await wrapper.setProps({ modelValue: '' });

            // then
            expect(wrapper.vm.inputValue).toBe(null);
        });

        it('upper modifier가 있을 때 외부에서 소문자를 전달하면 대문자로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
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
            const wrapper = mount(VsInput, {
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
            const wrapper = mount(VsInput, {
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

        it('type이 text일 때 외부에서 숫자를 전달하면 문자열로 변환되어야 한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: {
                    type: 'text',
                    modelValue: '',
                },
            });

            // when
            await wrapper.setProps({ modelValue: 999 });

            // then
            expect(wrapper.vm.inputValue).toBe('999');
            expect(typeof wrapper.vm.inputValue).toBe('string');
        });
    });

    describe('a11y', () => {
        it('라벨은 input을 for로 가리키고, 검증 에러는 aria-invalid와 aria-describedby로 연결된다', async () => {
            // given
            const wrapper = mount(VsInput, { props: { id: 'email', label: 'Email', required: true, modelValue: '' } });
            const input = wrapper.find('input');
            expect(wrapper.find('label.vs-label').attributes('for')).toBe('email');
            expect(input.attributes('aria-invalid')).toBeUndefined();

            // when
            await wrapper.vm.validate();
            await nextTick();

            // then
            expect(input.attributes('aria-invalid')).toBe('true');
            expect(input.attributes('aria-describedby')).toBe('email-messages');
            expect(wrapper.find('#email-messages .vs-message').attributes('role')).toBe('alert');
        });
    });

    describe('update:valid 초기값', () => {
        it('rule이 없어도 마운트 후 현재 valid 값을 한 번 emit한다', async () => {
            // given, when
            const wrapper = mount(VsInput, { props: { modelValue: '' } });
            await flushPromises();

            // then
            expect(wrapper.emitted('update:valid')).toEqual([[true]]);
        });

        it('초기값이 유효하지 않으면 false를 한 번만 emit한다', async () => {
            // given, when
            const wrapper = mount(VsInput, { props: { modelValue: '', required: true } });
            await flushPromises();

            // then
            expect(wrapper.emitted('update:valid')).toEqual([[false]]);
        });
    });

    describe('native value 동기화', () => {
        it('정규화 결과가 기존 값과 같아도 native value를 값에 맞추고 캐럿을 유지한다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: { modelValue: 'ABC', modelModifiers: { upper: true } },
                attachTo: document.body,
            });
            const input = wrapper.find('input');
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
            const wrapper = mount(VsInput, { props: { modelValue: '', modelModifiers: { upper: true } } });
            const input = wrapper.find('input');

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
            const wrapper = mount(VsInput);
            const input = wrapper.find('input');
            await input.trigger('compositionstart');
            await input.setValue('ka');

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(input.element.value).toBe('');
        });

        it('number 타입에서 값이 같은 표기는 덮어쓰지 않는다', async () => {
            // given
            const wrapper = mount(VsInput, { props: { modelValue: 1, type: 'number' } });
            const input = wrapper.find('input');

            // when
            await input.setValue('1.0');

            // then
            expect(input.element.value).toBe('1.0');
            expect(wrapper.vm.inputValue).toBe(1);
        });

        it('VsForm의 clear()도 badInput 상태를 지운다', async () => {
            // given
            const wrapper = mount(VsForm, { slots: { default: () => h(VsInput, { type: 'number' }) } });
            const input = wrapper.find('input');
            Object.defineProperty(input.element, 'validity', { value: { badInput: true }, configurable: true });
            await input.trigger('input');
            expect(wrapper.find('.vs-clear-button').exists()).toBe(true);

            // when
            wrapper.vm.clear();
            await nextTick();

            // then
            expect(wrapper.find('.vs-clear-button').exists()).toBe(false);
        });
    });

    describe('명세: 이벤트 순서와 횟수', () => {
        const rejectBad = (v: unknown) => (v === 'bad' ? 'bad' : '');

        function mountRecorded(modelValue: unknown, props: Record<string, unknown> = {}) {
            // mount 중에 emit되는 시점에는 wrapper가 아직 없어서 한 tick 미룬다
            const recorder = createEventRecorder((value) =>
                nextTick(() => wrapper.setProps({ modelValue: value as string })),
            );
            const wrapper = mount(VsInput, {
                props: { modelValue: modelValue as string, rules: [rejectBad], ...props, ...recorder.listeners },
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

        it('null 초기값으로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded(null);
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', ''],
                ['change', ''],
            ]);
        });

        it('number 타입에 문자열 초기값으로 mount하면 정규화된 값으로 update:modelValue와 change를 emit한다', async () => {
            // given, when
            const { recorder } = mountRecorded('5', { type: 'number' });
            await settle();

            // then
            expect(recorder.takeWithoutValid()).toEqual([
                ['update:modelValue', 5],
                ['change', 5],
            ]);
        });

        it('사용자가 입력하면 update:modelValue, update:changed, change 순으로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('a');
            await settle();
            recorder.take();

            // when
            await wrapper.find('input').setValue('b');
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

        it('외부에서 null modelValue가 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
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

        it('number 타입에 외부에서 문자열 modelValue가 들어오면 정규화된 값으로 한 번만 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded(1, { type: 'number' });
            await settle();
            recorder.take();

            // when
            await wrapper.setProps({ modelValue: '7' });
            await settle();

            // then
            expect(recorder.take()).toEqual([
                ['update:modelValue', 7],
                ['update:changed', true],
                ['change', 7],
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

        it('clear 버튼을 누르면 clear()와 같은 순서로 emit한다', async () => {
            // given
            const { wrapper, recorder } = mountRecorded('bad');
            await settle();
            recorder.take();

            // when
            await wrapper.find('button.vs-clear-button').trigger('click');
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
            await wrapper.find('input').setValue('bad');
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
            const wrapper = mount(VsInput, { props: { name: 'title', modelValue: 'a' }, attachTo: form });

            // when
            await wrapper.find('input').setValue('hello');

            // then
            expect(getFormEntries(form)).toEqual([['title', 'hello']]);
            wrapper.unmount();
        });

        it('number 타입이면 숫자를 문자열로 FormData에 넣는다', async () => {
            // given
            const wrapper = mount(VsInput, {
                props: { name: 'count', type: 'number', modelValue: 1 },
                attachTo: form,
            });

            // when
            await wrapper.find('input').setValue('42');

            // then
            expect(getFormEntries(form)).toEqual([['count', '42']]);
            wrapper.unmount();
        });

        it('disabled이면 FormData에서 빠진다', () => {
            // given, when
            const wrapper = mount(VsInput, {
                props: { name: 'title', modelValue: 'hello', disabled: true },
                attachTo: form,
            });

            // then
            expect(getFormEntries(form)).toEqual([]);
            wrapper.unmount();
        });
    });
});
