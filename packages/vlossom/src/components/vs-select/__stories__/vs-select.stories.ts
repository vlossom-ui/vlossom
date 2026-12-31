import { ref } from 'vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { colorScheme, getColorSchemeTemplate } from '@/storybook';
import VsChip from '@/components/vs-chip/VsChip.vue';
import VsSelect from './../VsSelect.vue';

type VsSelectArgs = InstanceType<typeof VsSelect>['$props'];

const meta: Meta<VsSelectArgs> = {
    title: 'Components/Input Components/VsSelect',
    component: VsSelect,
    render: (args: VsSelectArgs) => ({
        components: { VsSelect },
        setup() {
            return { args };
        },
        template: '<vs-select v-bind="args" />',
    }),
    tags: ['autodocs'],
    argTypes: {
        colorScheme,
        modelValue: { control: false },
        options: { control: false },
        size: {
            control: 'select',
            options: ['xs', 'sm', 'md', 'lg', 'xl'],
            description: 'Select 크기 (트리거 높이 · 패딩 · 폰트 · 옵션 드롭다운)',
            table: { defaultValue: { summary: 'md' } },
        },
    },
};

export default meta;
type Story = StoryObj<VsSelectArgs>;

const basicOptions = ['Apple', 'Banana', 'Orange', 'Mango', 'Pineapple', 'Strawberry'];

const manyOptions = Array.from({ length: 10000 }, (_, i) => `Option ${i + 1}`);

const objectOptions = [
    { id: 1, name: 'Apple', category: 'Fruits', unavailable: false },
    { id: 2, name: 'Banana', category: 'Fruits', unavailable: false },
    { id: 3, name: 'Orange', category: 'Fruits', unavailable: false },
    { id: 4, name: 'Carrot', category: 'Vegetables', unavailable: false },
    { id: 5, name: 'Broccoli', category: 'Vegetables', unavailable: true },
    { id: 6, name: 'Tomato', category: 'Vegetables', unavailable: false },
];

export const Default: Story = {
    args: {
        label: 'Select',
        options: basicOptions,
        placeholder: 'Select an option',
        modelValue: null,
    },
};

export const FocusPlaceholder: Story = {
    parameters: {
        docs: {
            description: {
                story: 'select가 포커스되거나 열려 있을 때는 focusPlaceholder를, 그 외에는 placeholder를 보여줍니다.',
            },
        },
    },
    args: {
        label: 'Select',
        options: basicOptions,
        placeholder: 'Select a fruit',
        focusPlaceholder: 'Pick from the list below',
        modelValue: null,
    },
};

export const Sizes: Story = {
    parameters: {
        docs: {
            description: {
                story: 'size prop으로 트리거 높이 · 패딩 · 폰트 · 모서리 반경 · 옵션 드롭다운을 한꺼번에 조절합니다.',
            },
        },
    },
    render: () => ({
        components: { VsSelect },
        setup() {
            const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
            return { sizes, basicOptions };
        },
        template: `
            <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                <div v-for="size in sizes" :key="size">
                    <p style="margin: 0 0 0.5rem; font-weight: 600;">size = "{{ size }}"</p>
                    <vs-select :size="size" :options="basicOptions" placeholder="Select an option" search />
                </div>
            </div>
        `,
    }),
};

export const Multiple: Story = {
    args: {
        label: 'Multiple Select',
        options: basicOptions,
        placeholder: 'Select multiple options',
        multiple: true,
        modelValue: [],
    },
};

export const WithObjects: Story = {
    args: {
        label: 'Fruits & Vegetables',
        options: objectOptions,
        optionLabel: 'name',
        optionValue: 'id',
        placeholder: 'Select a product',
        modelValue: null,
    },
};

export const WithSearch: Story = {
    args: {
        label: 'Searchable Select',
        options: basicOptions,
        placeholder: 'Search and select',
        search: true,
        modelValue: null,
    },
};

export const WithSearchOptions: Story = {
    args: {
        label: 'Searchable with custom placeholder',
        options: basicOptions,
        placeholder: 'Select an option',
        search: {
            useRegex: false,
            useCaseSensitive: false,
            placeholder: 'Type to search...',
        },
        modelValue: null,
    },
};

export const WithSearchExtraKeys: Story = {
    parameters: {
        docs: {
            description: {
                story: 'search.extraKeys로 label 외에 객체 옵션의 다른 필드(점 경로 포함)도 검색합니다.',
            },
        },
    },
    render: () => ({
        components: { VsSelect },
        setup() {
            const users = [
                { id: 1, name: 'John Doe', email: 'john@example.com', profile: { team: 'Design' } },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com', profile: { team: 'Platform' } },
                { id: 3, name: 'Bob Johnson', email: 'bob@example.com', profile: { team: 'Marketing' } },
            ];
            return { users };
        },
        template: `
            <vs-select
                label="Search by name, email, or team"
                :options="users"
                option-label="name"
                option-value="id"
                :search="{ extraKeys: ['email', 'profile.team'] }"
                :model-value="null"
            >
                <template #option="{ option }">
                    <div>{{ option.name }}</div>
                    <div class="text-sm text-gray-500">{{ option.email }} / {{ option.profile.team }}</div>
                </template>
            </vs-select>
        `,
    }),
};

export const WithSelectAll: Story = {
    args: {
        label: 'Multiple with Select All',
        options: basicOptions,
        placeholder: 'Select options',
        multiple: true,
        selectAll: true,
        modelValue: [],
    },
};

export const WithGroups: Story = {
    args: {
        label: 'Grouped Options',
        options: objectOptions,
        optionLabel: 'name',
        optionValue: 'id',
        groupBy: (option: any) => option.category,
        placeholder: 'Select a product',
        modelValue: null,
    },
};

export const WithDisabledOptions: Story = {
    args: {
        label: 'With Disabled Options',
        options: objectOptions,
        optionLabel: 'name',
        optionValue: 'id',
        optionDisabled: (option: any) => option.unavailable,
        placeholder: 'Select a product',
        modelValue: null,
    },
};

export const WithValidation: Story = {
    args: {
        label: 'Select with Validation',
        options: basicOptions,
        placeholder: 'Required field',
        required: true,
        modelValue: null,
    },
};

export const WithMinMax: Story = {
    args: {
        label: 'Multiple Select with Min/Max',
        options: basicOptions,
        placeholder: 'Select 2-3 options',
        multiple: true,
        min: 2,
        max: 3,
        modelValue: [],
    },
};

export const WithClosableChips: Story = {
    args: {
        label: 'Multiple with Closable Chips',
        options: basicOptions,
        placeholder: 'Select options',
        multiple: true,
        closableChips: true,
        modelValue: ['Apple', 'Banana', 'Orange'],
    },
};

export const WithCollapseChips: Story = {
    args: {
        label: 'Multiple with Collapse Chips',
        options: basicOptions,
        placeholder: 'Select options',
        multiple: true,
        collapseChips: true,
        modelValue: ['Apple', 'Banana', 'Orange', 'Mango'],
    },
};

export const NoChip: Story = {
    args: {
        label: 'Multiple without Chips',
        options: basicOptions,
        placeholder: 'Select options',
        multiple: true,
        noChip: true,
        modelValue: ['Apple', 'Banana', 'Orange'],
    },
};

export const Disabled: Story = {
    args: {
        label: 'Disabled Select',
        options: basicOptions,
        placeholder: 'Disabled',
        disabled: true,
        modelValue: 'Apple',
    },
};

export const Loading: Story = {
    args: {
        label: 'Loading Select',
        options: basicOptions,
        placeholder: 'Loading options...',
        loading: true,
        modelValue: 'Apple',
    },
};

export const Readonly: Story = {
    args: {
        label: 'Readonly Select',
        options: basicOptions,
        placeholder: 'Readonly',
        readonly: true,
        modelValue: 'Apple',
    },
};

export const NoClear: Story = {
    args: {
        label: 'No Clear Button',
        options: basicOptions,
        placeholder: 'Select an option',
        noClear: true,
        modelValue: 'Apple',
    },
};

export const ManyOptions: Story = {
    args: {
        label: 'Many Options (virtual scroll)',
        options: manyOptions,
        placeholder: 'Select an option',
        search: true,
        modelValue: null,
    },
};

export const NoVirtual: Story = {
    args: {
        label: 'No Virtual',
        options: manyOptions.slice(0, 1000),
        placeholder: 'Select an option',
        noVirtual: true,
        modelValue: null,
    },
};

export const ColorScheme: Story = {
    render: () => ({
        components: { VsSelect },
        template: `
            <div>
                ${getColorSchemeTemplate(`
                    <vs-select
                        :label="'{{color}} Select'"
                        :options="['Option 1', 'Option 2', 'Option 3']"
                        :model-value="'Option 1'"
                        color-scheme="{{color}}"
                    />
                `)}
            </div>
        `,
    }),
};

export const StyleSet: Story = {
    args: {
        label: 'Custom Style',
        options: basicOptions,
        placeholder: 'Select an option',
        styleSet: {
            $option: {
                $focused: {
                    backgroundColor: '#f5f5f5',
                },
            },
            fontSize: '1rem',
        },
        modelValue: null,
    },
};

export const CustomOption: Story = {
    render: () => ({
        components: { VsSelect },
        setup() {
            const users = [
                { id: 1, name: 'John Doe', email: 'john@example.com' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
                { id: 3, name: 'Bob Johnson', email: 'bob@example.com' },
            ];
            return { users };
        },
        template: `
            <vs-select
                label="Select User"
                :options="users"
                option-label="name"
                option-value="id"
                placeholder="Choose a user"
                :model-value="null"
            >
                <template #option="{ label, value, selected }">
                    <div :style="{ fontWeight: selected ? 600 : undefined }">
                        <div>{{ label }}</div>
                        <div class="text-sm text-gray-500">{{ users.find(u => u.id === value)?.email }}</div>
                    </div>
                </template>
            </vs-select>
        `,
    }),
};

export const CustomSelectedOption: Story = {
    render: () => ({
        components: { VsSelect },
        setup() {
            const users = [
                { id: 1, name: 'John Doe', email: 'john@example.com' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
                { id: 3, name: 'Bob Johnson', email: 'bob@example.com' },
            ];
            return { users };
        },
        template: `
            <vs-select
                label="Select Users"
                :options="users"
                option-label="name"
                option-value="id"
                placeholder="Choose users"
                :model-value="[1, 2]"
                multiple
            >
                <template #option="{ label, option }">
                    <div>
                        <div>{{ label }}</div>
                        <div class="text-sm text-gray-500">{{ option.email }}</div>
                    </div>
                </template>
                <template #selected-option="{ label }">
                    <strong>{{ label }}</strong>
                </template>
            </vs-select>
        `,
    }),
};

export const CustomChipOption: Story = {
    parameters: {
        docs: {
            description: {
                story: 'option slot에서 vs-chip을 직접 그릴 때 noChip을 사용하면 트리거에서 칩이 중첩되지 않습니다.',
            },
        },
    },
    render: () => ({
        components: { VsChip, VsSelect },
        setup() {
            const labels = [
                { id: 1, name: 'Bug', color: 'red' },
                { id: 2, name: 'Feature', color: 'blue' },
                { id: 3, name: 'Docs', color: 'green' },
            ];
            return { labels };
        },
        template: `
            <vs-select
                label="Select Labels"
                :options="labels"
                option-label="name"
                option-value="id"
                :model-value="[1, 2]"
                multiple
                collapse-chips
                no-chip
            >
                <template #option="{ label, option }">
                    <vs-chip :color-scheme="option.color" size="xs" primary>{{ label }}</vs-chip>
                </template>
            </vs-select>
        `,
    }),
};

export const CustomSelection: Story = {
    render: () => ({
        components: { VsSelect },
        setup() {
            return { options: basicOptions };
        },
        template: `
            <vs-select
                label="Custom Selection"
                :options="options"
                placeholder="Select options"
                :model-value="[options[0], options[1]]"
                multiple
            >
                <template #selection="{ selectedOptions, clear }">
                    <span>{{ selectedOptions.map((o) => o.label).join(' / ') }}</span>
                    <button type="button" class="text-sm underline" @click.stop="clear()">Reset</button>
                </template>
            </vs-select>
        `,
    }),
};

export const WithHeaderFooter: Story = {
    render: () => ({
        components: { VsSelect },
        setup() {
            const options = basicOptions;
            return { options };
        },
        template: `
            <vs-select
                label="Select with Header & Footer"
                :options="options"
                placeholder="Select an option"
                :model-value="null"
                search
            >
                <template #options-header>
                    <div class="p-2 border-b text-sm text-gray-600">
                        Popular options
                    </div>
                </template>
                <template #options-footer>
                    <div class="p-2 border-t text-sm text-gray-600">
                        Total: {{ options.length }} options
                    </div>
                </template>
            </vs-select>
        `,
    }),
};

export const WithCustomGroup: Story = {
    render: () => ({
        components: { VsSelect },
        setup() {
            const products = [
                { id: 1, name: 'Apple', category: 'Fruits', icon: '🍎' },
                { id: 2, name: 'Banana', category: 'Fruits', icon: '🍌' },
                { id: 3, name: 'Carrot', category: 'Vegetables', icon: '🥕' },
                { id: 4, name: 'Broccoli', category: 'Vegetables', icon: '🥦' },
            ];
            return { products };
        },
        template: `
            <vs-select
                label="Products with Custom Groups"
                :options="products"
                option-label="name"
                option-value="id"
                :group-by="(option) => option.category"
                placeholder="Select a product"
                :model-value="null"
            >
                <template #group="{ groupName }">
                    <div class="text-purple-600" style="font-weight: 600">
                        {{ groupName }} Category
                    </div>
                </template>
                <template #option="{ label, value }">
                    <div class="flex items-center gap-2">
                        <span>{{ products.find(p => p.id === value)?.icon }}</span>
                        <span>{{ label }}</span>
                    </div>
                </template>
            </vs-select>
        `,
    }),
};

export const BeforeChange: Story = {
    render: (args: VsSelectArgs) => ({
        components: { VsSelect },
        setup() {
            const modelValue = ref('Apple');
            const beforeChange = (from: any, to: any) => window.confirm(`${from} → ${to}`);
            return { args, modelValue, beforeChange };
        },
        template: '<vs-select v-bind="args" v-model="modelValue" :before-change="beforeChange" />',
    }),
    args: {
        options: ['Apple', 'Banana', 'Orange'],
    },
};
