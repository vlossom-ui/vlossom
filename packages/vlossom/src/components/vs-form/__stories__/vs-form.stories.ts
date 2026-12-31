import { ref, useTemplateRef, type Ref, type TemplateRef } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { VsButton, VsCheckbox, VsInput, VsTextarea } from '@/components';
import type { VsFormRef } from './../types';
import VsForm from './../VsForm.vue';

const meta: Meta<typeof VsForm> = {
    title: 'Components/Input Components/VsForm',
    component: VsForm,
    parameters: {
        docs: {
            description: {
                component:
                    'VsForm은 자식 입력 컴포넌트의 검증, clear, reset을 한 번에 처리하고 disabled/readonly를 전파하는 폼 컴포넌트입니다. ' +
                    'submit 시 자식 입력을 모두 검증하고, native reset 버튼은 reset()과 같게 동작합니다.',
            },
        },
    },
    render: (args: any) => ({
        components: { VsForm, VsInput, VsTextarea, VsCheckbox, VsButton },
        setup() {
            const name = ref('');
            const memo = ref('');
            const agree = ref(false);
            const valid = ref(false);
            const changed = ref(false);
            return { args, name, memo, agree, valid, changed };
        },
        template: `
            <vs-form v-bind="args" v-model:valid="valid" v-model:changed="changed">
                <vs-input v-model="name" name="name" label="Name" required />
                <vs-textarea v-model="memo" name="memo" label="Memo" />
                <vs-checkbox v-model="agree" name="agree" check-label="Agree" required />
                <div style="display: flex; gap: 0.5rem;">
                    <vs-button type="submit" primary>Submit</vs-button>
                    <vs-button type="reset">Reset</vs-button>
                </div>
                <p>valid: {{ valid }}, changed: {{ changed }}</p>
            </vs-form>
        `,
    }),
    tags: ['autodocs'],
    argTypes: {
        changed: {
            control: false,
            description: '자식 입력 중 하나라도 변경되었는지 여부 (v-model:changed, 출력 전용)',
            table: { category: 'Model' },
        },
        valid: {
            control: false,
            description: '모든 자식 입력의 검증 통과 여부 (v-model:valid, 출력 전용)',
            table: { category: 'Model' },
        },
        disabled: {
            control: 'boolean',
            description: '모든 자식 입력 비활성화',
            table: { category: 'Form Props' },
        },
        nativeSubmit: {
            control: 'boolean',
            description: '검증을 통과하면 브라우저 기본 제출을 진행',
            table: { category: 'Form Props' },
        },
        readonly: {
            control: 'boolean',
            description: '모든 자식 입력을 읽기 전용으로 설정',
            table: { category: 'Form Props' },
        },
        gridSize: {
            control: 'text',
            description: '그리드 열 수',
            table: { category: 'Grid Props' },
        },
        columnGap: {
            control: 'text',
            description: '그리드 열 사이의 간격',
            table: { category: 'Grid Props' },
        },
        rowGap: {
            control: 'text',
            description: '그리드 행 사이의 간격',
            table: { category: 'Grid Props' },
        },
    },
    args: {
        rowGap: '1rem',
    },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
    args: { disabled: true },
};

export const Readonly: Story = {
    args: { readonly: true },
};

export const Methods: Story = {
    parameters: {
        docs: {
            description: {
                story: 'validate(), clear(), reset()으로 자식 입력을 한 번에 다룰 수 있습니다.',
            },
        },
    },
    render: (args: any) => ({
        components: { VsForm, VsInput, VsButton },
        setup() {
            const formRef: TemplateRef<VsFormRef> = useTemplateRef('formRef');
            const name = ref('Vlossom');
            const email = ref('');
            const invalidIds: Ref<string[]> = ref([]);

            async function validate() {
                if (await formRef.value?.validate()) {
                    invalidIds.value = [];
                }
            }

            return { args, formRef, name, email, invalidIds, validate };
        },
        template: `
            <vs-form v-bind="args" ref="formRef" @error="invalidIds = $event">
                <vs-input id="name" v-model="name" label="Name" required />
                <vs-input id="email" v-model="email" label="Email" required />
                <div style="display: flex; gap: 0.5rem;">
                    <vs-button primary @click="validate">Validate</vs-button>
                    <vs-button @click="formRef.clear()">Clear</vs-button>
                    <vs-button @click="formRef.reset()">Reset</vs-button>
                </div>
                <p>invalid ids: {{ invalidIds }}</p>
            </vs-form>
        `,
    }),
};
