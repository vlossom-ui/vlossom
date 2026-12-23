import { watch } from 'vue';
import type { ComputedRef } from 'vue';

export function useStatusEmit(
    emit: (event: any, ...args: any[]) => void,
    valid: ComputedRef<boolean>,
    changed: ComputedRef<boolean>,
) {
    let emittedValid: boolean | undefined;
    let emittedChanged = false;

    function emitStatus() {
        if (valid.value !== emittedValid) {
            emittedValid = valid.value;
            emit('update:valid', emittedValid);
        }
        if (changed.value !== emittedChanged) {
            emittedChanged = changed.value;
            emit('update:changed', emittedChanged);
        }
    }
    // async rule 결과나 rules prop 변경은 commit 밖에서 valid를 바꾼다
    watch([valid, changed], emitStatus);

    return emitStatus;
}
