import type { Component } from 'vue';
import type { ColorScheme, OverlayCallbacks, SizeProp } from '@/declaration';
import type { VsModalNodeStyleSet } from '@/components/vs-modal/types';

export interface ModalOptions {
    attrs?: Record<string, unknown>;
    beforeClose?: () => Promise<boolean> | boolean;
    container?: string;
    colorScheme?: ColorScheme;
    styleSet?: string | VsModalNodeStyleSet;
    callbacks?: OverlayCallbacks;
    dimClose?: boolean;
    dimmed?: boolean;
    draggable?: boolean;
    escClose?: boolean;
    focusLock?: boolean;
    hideScroll?: boolean;
    id?: string;
    scrollLock?: boolean | string;
    componentProps?: Record<string, any>;
    size?: SizeProp | { width?: SizeProp; height?: SizeProp };
}

export interface ModalInfo extends ModalOptions {
    container: string;
    id: string;
    content: string | Component;
}

export interface ModalPlugin {
    open(content: string, options?: Omit<ModalOptions, 'componentProps'>): string;
    open(content: Component, options?: ModalOptions): string;
    emit(eventName: string, ...args: any[]): void | Promise<void>;
    emitWithId(id: string, eventName: string, ...args: any[]): void | Promise<void>;
    close(container?: string): Promise<boolean>;
    closeWithId(id: string): Promise<boolean>;
    clear(container?: string): void;
}
