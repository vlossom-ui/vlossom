<template>
    <div class="vs-table-viewer">{{ value }}</div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

// TODO: 빌드와 배포 구성을 확인하기 위한 더미 컴포넌트. Vlossom 2 기준으로 구현해서 교체한다
export default defineComponent({
    name: 'VsTableViewer',
    props: {
        value: { required: true },
    },
});
</script>

<style src="./VsTableViewer.css" />
