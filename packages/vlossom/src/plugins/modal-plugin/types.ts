import type { Component } from 'vue';
import type { ColorScheme, OverlayCallbacks, SizeProp } from '@/declaration';
import type { VsModalNodeStyleSet } from '@/components/vs-modal/types';

export interface ModalOptions {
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
    attrs?: Record<string, unknown>;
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
    emit<T = unknown>(eventName: string, ...args: any[]): Promise<T | void>;
    emitWithId<T = unknown>(id: string, eventName: string, ...args: any[]): Promise<T | void>;
    close(container?: string): Promise<boolean>;
    closeWithId(id: string): Promise<boolean>;
    clear(container?: string): void;
}
