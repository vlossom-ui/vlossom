import { useOptionsStore } from '@/stores';
import type { VlossomMessage, VlossomMessageKey, VlossomMessageParams } from '@/declaration';

type MessageArgs<K extends VlossomMessageKey> = [VlossomMessageParams<K>] extends [never]
    ? []
    : [params: VlossomMessageParams<K>];

export function useMessages() {
    const { messages: optionMessages } = useOptionsStore();

    function getMessage<K extends VlossomMessageKey>(key: K, ...[params]: MessageArgs<K>): string {
        const message: VlossomMessage<VlossomMessageParams<K>> = optionMessages.value[key];
        return typeof message === 'function' ? message(params as VlossomMessageParams<K>) : message;
    }

    return { optionMessages, getMessage };
}
