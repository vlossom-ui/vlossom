import { watch } from 'vue';
import type { WatchSource } from 'vue';

/**
 * 값 파이프라인의 write와 notify 사이에서 native 요소를 값에 맞추는 단계.
 * 렌더는 change emit보다 늦어서, change 안에서 읽는 FormData가 새 값과 맞으려면 값이 바뀌는 즉시 맞춰야 한다.
 * 요소가 mount될 때와 name, options처럼 commit을 거치지 않는 변경에도 맞춰야 해서 commit이 부르지 않고 값을 따라간다.
 */
export function useNativeSync(sources: WatchSource[], sync: () => void) {
    watch(sources, sync, { flush: 'sync', immediate: true });
}
