<script lang="ts">
import { defineComponent, h, toRefs, type Component, type PropType } from 'vue';
import { VsComponent } from '@/declaration';
import { stringUtil } from '@/utils';

const componentName = VsComponent.VsRender;
export default defineComponent({
    name: componentName,
    props: {
        content: {
            type: [String, Object, Function] as PropType<string | Component>,
            required: true,
        },
        componentProps: {
            type: Object as PropType<Record<string, any>>,
            default: () => ({}),
        },
    },
    setup(props) {
        const { content, componentProps } = toRefs(props);

        function renderElement(element: Element) {
            const attributes: Record<string, any> = {};
            Array.from(element.attributes).forEach((attr) => {
                attributes[attr.name] = attr.value;
            });

            const children: any[] = [];
            Array.from(element.childNodes).forEach((child) => {
                if (child.nodeType === Node.TEXT_NODE) {
                    const text = child.textContent?.trim();
                    if (text) {
                        children.push(text);
                    }
                } else if (child.nodeType === Node.ELEMENT_NODE) {
                    children.push(renderElement(child as Element));
                }
            });

            return h(element.tagName.toLowerCase(), attributes, children);
        }

        function renderStringAsComponent(htmlString: string) {
            if (!htmlString || !/<[^>]*>/.test(htmlString)) {
                return () => h('span', null, htmlString);
            }
            try {
                const parser = new DOMParser();
                const doc = parser.parseFromString(stringUtil.sanitizeHtml(htmlString.trim()), 'text/html');
                const needRootElement = doc.body.childNodes.length > 1;
                if (needRootElement) {
                    return renderStringAsComponent(`<div>${htmlString}</div>`);
                }
                const element = doc.body.firstElementChild;

                if (!element) {
                    return () => h('span', null, htmlString);
                }

                return () => renderElement(element);
            } catch {
                return () => h('span', null, htmlString);
            }
        }

        return () => {
            if (typeof content.value === 'string') {
                const componentFn = renderStringAsComponent(content.value);
                return componentFn();
            }
            return h(content.value, componentProps.value);
        };
    },
});
</script>
