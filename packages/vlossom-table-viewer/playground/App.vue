<template>
    <div :style="{ display: 'grid', gap: '1rem', padding: '1rem' }">
        <vs-theme-button />
        <vs-table-viewer :value="resultSet" :options="resultSetOptions" color-scheme="blue">
            <template #toolbar="{ depth }">
                <select v-if="depth === 0" v-model="decimal" aria-label="Decimal places">
                    <option :value="0">0</option>
                    <option :value="2">2</option>
                </select>
            </template>
            <template #actions="{ value, path }">
                <button type="button" @click="selected = `${path.join('.')} ${value.Key}`">Select</button>
            </template>
        </vs-table-viewer>
        <p>Selected: {{ selected }}</p>
        <vs-table-viewer :value="mixed" :options="mixedOptions" />
        <vs-table-viewer
            :value="nested"
            :options="nestedOptions"
            :open-depth="1"
            color-scheme="purple"
            :style-set="{ maxHeight: '20rem' }"
        />
        <vs-table-viewer
            :value="largeArray"
            :options="largeArrayOptions"
            color-scheme="green"
            :style-set="{ maxHeight: '20rem' }"
        />
    </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue';
import { ValueElement, VsTableViewer } from '@/index';

class User {
    children: User[] = [];
    parent: User | null = null;

    constructor(
        public name: string,
        public birthday: Date,
    ) {}

    add(child: User) {
        child.parent = this;
        this.children.push(child);
        return this;
    }
}

export default defineComponent({
    components: { VsTableViewer },
    setup() {
        const resultSet = [
            { Key: 'US', 15: 1, 16: 0, 17: 0, 18: 2 },
            { Key: 'EN', 15: 0, 16: 0, 17: 1.25, 18: 0 },
            { Key: 'RU', 15: 0, 16: 2, 17: 0, 18: 0 },
        ];

        const decimal = ref(0);
        const selected = ref('');

        const resultSetOptions = computed(() => [
            { path: '', title: 'Result Set', copy: true, keys: ['Key', '15', '16', '17', '18'] },
            { path: '[].15', style: (value: number) => ({ color: value > 0 ? 'red' : undefined }) },
            { path: '[].16', zeroCharacter: '-' },
            { path: '[]|[].Key|[].18', copy: true },
            { path: '[].17', decimal: decimal.value },
        ]);

        const mixed = {
            text: 'hello\nworld',
            multiLine: 'hello<br>world',
            emptyText: '',
            title: 'User 1',
            site: 'https://github.com/vlossom-ui/vlossom',
            isoDate: '2021-09-01',
            nothing: null,
            missing: undefined,
            active: true,
            deleted: false,
            tags: ['vue', 'table'],
            user: new User('Tom', new Date(1990, 0, 1)).add(new User('Mary', new Date(2020, 4, 5))),
            map: new Map<unknown, unknown>([
                ['a', 1],
                [{ id: 1 }, [1, 2]],
            ]),
            set: new Set([1, 2]),
            error: new Error('fail'),
            mixedArray: [1, null, { id: 1, name: 'Kim' }, { id: 2, email: 'lee@example.com' }],
            emptyObject: {},
            emptyArray: [],
        };

        const mixedOptions = [{ path: 'multiLine', type: ValueElement.MultiLine }];

        const nested = {
            teams: Array.from({ length: 3 }, (_, team) => ({
                team: `Team ${team + 1}`,
                members: Array.from({ length: 20 }, (__, index) => ({ id: index + 1, name: `Member ${index + 1}` })),
            })),
        };

        const searchOptions = [{ path: '|teams|teams.[].members', search: true }];

        const nestedOptions = [...searchOptions, { path: '|teams', openStep: true }];

        const largeArrayOptions = [...searchOptions, { path: '[]', copy: true }];

        const largeArray = Array.from({ length: 700 }, (_, index) => ({ id: index + 1, name: `User ${index + 1}` }));

        return {
            decimal,
            selected,
            resultSet,
            resultSetOptions,
            mixed,
            mixedOptions,
            nested,
            nestedOptions,
            largeArrayOptions,
            largeArray,
        };
    },
});
</script>
