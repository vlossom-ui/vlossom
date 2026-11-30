import { ref, type Ref, readonly } from 'vue';
import { type OverlayTuple, type OverlayCallbacks, OVERLAY_CLOSE, OVERLAY_OPEN } from '@/declaration';

export class OverlayCallbackStore {
    // overlay tuple: [id, { [eventName: callback }]
    private _overlays: Ref<OverlayTuple[]> = ref([]);

    public overlays = readonly(this._overlays);

    private _keyListenerAdded = false;

    // import 시점이 아니라 첫 overlay 등록 시점에 붙여야 SSR/Node에서 import만으로 document에 접근하지 않음
    private addOverlayCallbackKeyEventListener() {
        if (this._keyListenerAdded || typeof document === 'undefined') {
            return;
        }
        this._keyListenerAdded = true;

        document.addEventListener('keydown', (event: KeyboardEvent) => {
            const keyEventName = `key-${event.code}`;
            // 툴팁처럼 키를 처리하지 않는 overlay가 위에 있어도 아래 overlay(모달 등)가 키를 받을 수 있도록 내려간다
            const overlay = [...this._overlays.value]
                .reverse()
                .find(([, callbacks]) => !!callbacks.value[keyEventName]);
            if (!overlay) {
                return;
            }

            this.run(overlay[0], keyEventName, event);
        });
    }

    public getLastOverlay(): [string, Ref<OverlayCallbacks>] | null {
        return this._overlays.value.length > 0 ? this._overlays.value[this._overlays.value.length - 1] : null;
    }

    public getLastOverlayId(): string {
        const overlay = this.getLastOverlay();
        if (!overlay) {
            return '';
        }
        return overlay[0];
    }

    public async run<T = void>(id: string, eventName: string, ...args: any[]): Promise<T | void> {
        const index = this._overlays.value.findIndex(([overlayId]) => overlayId === id);
        if (index === -1) {
            return;
        }
        const [, callbacks] = this._overlays.value[index];
        // 이벤트마다 반환 타입이 달라 저장 시점에는 unknown이고, 호출하는 쪽이 T로 기대 타입을 지정한다
        return (await callbacks.value[eventName]?.(...args)) as T | void;
    }

    public push(id: string, callbacks: Ref<OverlayCallbacks>) {
        this.addOverlayCallbackKeyEventListener();
        this._overlays.value.push([id, callbacks]);
        this.run(id, OVERLAY_OPEN);
        return this.run(id, 'open');
    }

    public pop(...args: any[]) {
        const overlay = this.getLastOverlay();
        if (!overlay) {
            return;
        }
        const [targetId] = overlay;
        this.run(targetId, OVERLAY_CLOSE, ...args);
        const result = this.run(targetId, 'close', ...args);
        this._overlays.value.pop();

        return result;
    }

    public remove(id: string, ...args: any[]) {
        const index = this._overlays.value.findIndex(([stackId]) => stackId === id);
        if (index === -1) {
            return;
        }
        const [targetId] = this._overlays.value[index];
        this.run(targetId, OVERLAY_CLOSE, ...args);
        const result = this.run(targetId, 'close', ...args);
        this._overlays.value.splice(index, 1);

        return result;
    }

    public clear(...args: any[]) {
        while (this._overlays.value.length > 0) {
            this.pop(...args);
        }
    }
}
