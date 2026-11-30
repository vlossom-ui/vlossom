import { ref, type Ref, computed } from 'vue';
import type { BarLayout, DrawerLayout, DrawerLayouts, DrawerPlacement } from '@/declaration';
import { objectUtil } from '@/utils';

function getDefaultBarLayout(): BarLayout {
    return { position: 'relative', height: '' };
}

function getDefaultDrawerLayout(placement: DrawerPlacement): DrawerLayout {
    return { isOpen: false, pushContainer: false, placement, size: '', resizing: false };
}

export class LayoutStore {
    private _header: Ref<BarLayout> = ref(getDefaultBarLayout());
    private _footer: Ref<BarLayout> = ref(getDefaultBarLayout());
    private _drawers: Ref<DrawerLayouts> = ref({
        left: getDefaultDrawerLayout('left'),
        top: getDefaultDrawerLayout('top'),
        right: getDefaultDrawerLayout('right'),
        bottom: getDefaultDrawerLayout('bottom'),
    });

    public static getDefaultLayoutStore(): LayoutStore {
        return new LayoutStore();
    }

    public header = computed(() => this._header.value);

    public setHeader(layout: BarLayout) {
        if (objectUtil.isEqual(this._header.value, layout)) {
            return;
        }

        this._header.value = layout;
    }

    public resetHeader() {
        this.setHeader(getDefaultBarLayout());
    }

    public footer = computed(() => this._footer.value);

    public setFooter(layout: BarLayout) {
        if (objectUtil.isEqual(this._footer.value, layout)) {
            return;
        }

        this._footer.value = layout;
    }

    public resetFooter() {
        this.setFooter(getDefaultBarLayout());
    }

    public drawers = computed(() => this._drawers.value);

    public setDrawers(layouts: DrawerLayouts) {
        this._drawers.value = layouts;
    }

    public setDrawer(layout: DrawerLayout) {
        const targetDrawer = this._drawers.value[layout.placement];

        if (objectUtil.isEqual(targetDrawer, layout)) {
            return;
        }

        this._drawers.value = {
            ...this._drawers.value,
            [layout.placement]: layout,
        };
    }

    public resetDrawer(placement: DrawerPlacement) {
        this.setDrawer(getDefaultDrawerLayout(placement));
    }
}
