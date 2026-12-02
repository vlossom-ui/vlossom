export interface VlossomRecipe {
    id: string;
    title: string;
    components: string[];
    keywords: string[];
    example: string;
}

/**
 * Composed multi-component patterns, built from the components' own Basic Usage examples in
 * packages/vlossom/src/components/*\/README.md so they use only documented props, events, and
 * slots. Curated here because no single component README owns a cross-component pattern.
 */
export const RECIPES: VlossomRecipe[] = [
    {
        id: 'form-with-validation',
        title: 'Form with required-field validation',
        components: ['VsForm', 'VsInput', 'VsButton'],
        keywords: ['form', 'validation', 'validate', 'required', 'login', 'signup', 'sign up', 'register'],
        example: `<template>
    <vs-form ref="formRef" :row-gap="8" @error="onError">
        <vs-input v-model="name" label="Name" required :grid="{ sm: 12, md: 6 }" />
        <vs-input v-model="email" label="Email" required :grid="{ sm: 12, md: 6 }" />
        <vs-responsive :grid="12">
            <vs-button @click="submit">Submit</vs-button>
        </vs-responsive>
    </vs-form>
</template>

<script setup>
import { ref } from 'vue';
const formRef = ref(null);
const name = ref('');
const email = ref('');

async function submit() {
    const isValid = await formRef.value.validate();
    if (isValid) {
        console.log('Form is valid');
    }
}

function onError(invalidIds) {
    console.log('Invalid fields:', invalidIds);
}
</script>`,
    },
    {
        id: 'modal-with-form',
        title: 'Form inside a modal dialog',
        components: ['VsModal', 'VsForm', 'VsInput', 'VsButton'],
        keywords: ['modal', 'dialog', 'popup form', 'edit form', 'create form'],
        example: `<template>
    <vs-button @click="isOpen = true">New item</vs-button>

    <vs-modal v-model="isOpen">
        <vs-form ref="formRef" @error="onError">
            <vs-input v-model="name" label="Name" required />
            <vs-button @click="submit">Save</vs-button>
        </vs-form>
    </vs-modal>
</template>

<script setup>
import { ref } from 'vue';
const isOpen = ref(false);
const formRef = ref(null);
const name = ref('');

async function submit() {
    const isValid = await formRef.value.validate();
    if (isValid) isOpen.value = false;
}

function onError(invalidIds) {
    console.log('Invalid fields:', invalidIds);
}
</script>`,
    },
    {
        id: 'table-with-pagination',
        title: 'Data table with built-in pagination',
        components: ['VsTable'],
        keywords: ['table', 'pagination', 'paging', 'rows', 'data table', 'list page'],
        example: `<template>
    <vs-table :columns="columns" :items="items" item-key="id" pagination />
</template>

<script setup>
const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'age', label: 'Age' },
];
const items = [
    { id: 1, name: 'Alice', age: 30 },
    { id: 2, name: 'Bob', age: 25 },
];
</script>`,
    },
];
