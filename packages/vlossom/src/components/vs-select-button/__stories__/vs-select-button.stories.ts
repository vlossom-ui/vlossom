import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { colorScheme, getColorSchemeTemplate } from '@/storybook';
import VsSelectButton from './../VsSelectButton.vue';

type VsSelectButtonArgs = InstanceType<typeof VsSelectButton>['$props'];

const meta: Meta<VsSelectButtonArgs> = {
    title: 'Components/Input Components/VsSelectButton',
    component: VsSelectButton,
    render: (args: VsSelectButtonArgs) => ({
        components: { VsSelectButton },
        setup() {
            return { args };
        },
        template: '<vs-select-button v-bind="args" />',
    }),
    tags: ['autodocs'],
    argTypes: {
        colorScheme,
        modelValue: { control: false },
        options: { control: false },
        size: {
            control: 'select',
            options: ['xs', 'sm', 'md', 'lg', 'xl'],
            description: '각 옵션 버튼으로 전파되는 사이즈',
            table: { defaultValue: { summary: 'md' } },
        },
    },
};

export default meta;
type Story = StoryObj<VsSelectButtonArgs>;

export const Default: Story = {
    args: {
        label: 'View',
        options: ['Day', 'Week', 'Month'],
        modelValue: 'Week',
    },
};

export const Multiple: Story = {
    args: {
        label: 'Text Style',
        options: ['Bold', 'Italic', 'Underline'],
        multiple: true,
        modelValue: ['Bold'],
    },
};

export const AllowEmpty: Story = {
    args: {
        label: 'Filter',
        options: ['Open', 'Closed'],
        allowEmpty: true,
        modelValue: null,
    },
};

export const Primary: Story = {
    args: {
        label: 'Size',
        options: ['S', 'M', 'L', 'XL'],
        primary: true,
        modelValue: 'M',
    },
};

export const Vertical: Story = {
    args: {
        label: 'Sort',
        options: ['Newest', 'Oldest', 'Popular'],
        vertical: true,
        modelValue: 'Newest',
    },
};

export const FullWidth: Story = {
    args: {
        label: 'Period',
        options: ['1D', '1W', '1M', '1Y'],
        width: '100%',
        modelValue: '1W',
    },
};

export const WithObjects: Story = {
    args: {
        label: 'Plan',
        options: [
            { label: 'Basic', value: 'basic' },
            { label: 'Pro', value: 'pro' },
            { label: 'Team', value: 'team' },
        ],
        optionLabel: 'label',
        optionValue: 'value',
        modelValue: 'basic',
    },
};

export const DisabledOptions: Story = {
    args: {
        label: 'Plan',
        options: [
            { label: 'Basic', value: 'basic', soldOut: false },
            { label: 'Pro', value: 'pro', soldOut: true },
            { label: 'Team', value: 'team', soldOut: false },
        ],
        optionLabel: 'label',
        optionValue: 'value',
        optionsDisabled: (option: any) => option.soldOut,
        modelValue: 'basic',
    },
};

export const Sizes: Story = {
    parameters: {
        docs: {
            description: {
                story: 'size prop이 각 옵션 버튼으로 전파되어 크기와 폰트를 한꺼번에 조절합니다.',
            },
        },
    },
    render: () => ({
        components: { VsSelectButton },
        setup() {
            const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
            return { sizes };
        },
        template: `
            <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                <div v-for="size in sizes" :key="size">
                    <p style="margin: 0 0 0.5rem; font-weight: 600;">size = "{{ size }}"</p>
                    <vs-select-button :size="size" :options="['Day', 'Week', 'Month']" model-value="Week" />
                </div>
            </div>
        `,
    }),
};

export const WithValidation: Story = {
    args: {
        label: 'Delivery',
        options: ['Standard', 'Express'],
        required: true,
        modelValue: null,
    },
};

export const ErrorState: Story = {
    args: {
        label: 'Answer',
        options: ['Yes', 'No'],
        state: 'error',
        modelValue: null,
    },
};

export const Disabled: Story = {
    args: {
        label: 'Disabled',
        options: ['Option 1', 'Option 2', 'Option 3'],
        disabled: true,
        modelValue: 'Option 1',
    },
};

export const Loading: Story = {
    args: {
        label: 'Loading',
        options: ['Option 1', 'Option 2', 'Option 3'],
        loading: true,
        modelValue: 'Option 1',
    },
};

export const Readonly: Story = {
    args: {
        label: 'Readonly',
        options: ['Option 1', 'Option 2', 'Option 3'],
        readonly: true,
        modelValue: 'Option 1',
    },
};

export const ColorScheme: Story = {
    render: () => ({
        components: { VsSelectButton },
        template: `
            <div>
                ${getColorSchemeTemplate(`
                    <vs-select-button
                        :label="'{{color}} Select Button'"
                        :options="['Day', 'Week', 'Month']"
                        model-value="Week"
                        primary
                        color-scheme="{{color}}"
                    />
                `)}
            </div>
        `,
    }),
};

export const StyleSet: Story = {
    args: {
        label: 'Theme',
        options: ['Light', 'Dark', 'System'],
        modelValue: 'System',
        styleSet: {
            padding: '3px',
            backgroundColor: '#f1f5f9',
            $item: {
                borderRadius: '0.375rem',
                $selected: {
                    backgroundColor: '#ffffff',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.12)',
                    color: '#0f172a',
                },
            },
        },
    },
};

export const CustomOptionContent: Story = {
    render: () => ({
        components: { VsSelectButton },
        setup() {
            const aligns = [
                { label: 'Align left', value: 'left', icon: '⇤' },
                { label: 'Align center', value: 'center', icon: '↔' },
                { label: 'Align right', value: 'right', icon: '⇥' },
            ];
            return { aligns };
        },
        template: `
            <vs-select-button
                label="Text Align"
                :options="aligns"
                option-label="label"
                option-value="value"
                model-value="left"
            >
                <template #option="{ option }">
                    <span aria-hidden="true">{{ option.icon }}</span>
                </template>
            </vs-select-button>
        `,
    }),
};
