import { defineComponent, provide } from 'vue';
import { FORM_EXCLUDE_KEY } from '@/declaration';

// 복합 입력 컴포넌트가 내부 구현으로 쓰는 입력이 VsForm에 별도 입력으로 등록되지 않도록 감싼다
export default defineComponent({
    name: 'VsFormExclude',
    setup(_, { slots }) {
        provide(FORM_EXCLUDE_KEY, true);
        return () => slots.default?.();
    },
});
