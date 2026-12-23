import { computed, ref } from 'vue';

type TextElement = HTMLInputElement | HTMLTextAreaElement;

export function useNativeValue(
    getElement: () => TextElement | null | undefined,
    getText: () => string,
    isSameText: (typed: string, text: string) => boolean = () => false,
) {
    const typedText = ref('');
    const isComposing = ref(false);

    // 조합 중인 텍스트나 값이 같은 다른 표기(1.0과 1)를 렌더가 덮어쓰면 이어서 입력할 수 없다
    const nativeValue = computed(() => {
        const text = getText();
        const keepsTyped = isComposing.value || (typedText.value !== '' && isSameText(typedText.value, text));
        return keepsTyped ? typedText.value : text;
    });

    function syncNativeValue() {
        const element = getElement();
        if (!element) {
            return;
        }
        typedText.value = element.value;
        if (element.value === nativeValue.value) {
            return;
        }
        const caret = element === document.activeElement ? element.selectionStart : null;
        element.value = nativeValue.value;
        // value를 대입하면 캐럿이 끝으로 간다. number처럼 selection이 없는 타입은 selectionStart가 null이다
        if (caret !== null) {
            element.setSelectionRange(caret, caret);
        }
    }

    function clearNativeValue() {
        typedText.value = '';
        isComposing.value = false;
        const element = getElement();
        if (element) {
            // badInput 텍스트는 value가 이미 ''로 읽히므로 비교하지 않고 대입해야 지워진다
            element.value = '';
        }
    }

    function onCompositionStart() {
        typedText.value = getElement()?.value ?? '';
        isComposing.value = true;
    }

    function onCompositionEnd() {
        isComposing.value = false;
        syncNativeValue();
    }

    return { nativeValue, syncNativeValue, clearNativeValue, onCompositionStart, onCompositionEnd };
}
