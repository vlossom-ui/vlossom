import {
    THEME_KEY,
    type GlobalColorSchemes,
    type GlobalStyleSets,
    type VlossomMessages,
    type Theme,
    type VlossomOptions,
} from '@/declaration';
import { useOptionsStore } from '@/stores';
import { domUtil, localStorageUtil } from '@/utils';
import {
    createToastPlugin,
    createModalPlugin,
    createAlertPlugin,
    createConfirmPlugin,
    createPromptPlugin,
    type ToastPlugin,
    type ModalPlugin,
    type AlertPlugin,
    type ConfirmPlugin,
    type PromptPlugin,
} from '@/plugins';

export class Vlossom {
    private _optionsStore = useOptionsStore();
    private _toast: ToastPlugin = createToastPlugin();
    private _modal: ModalPlugin = createModalPlugin();
    private _alert: AlertPlugin = createAlertPlugin(this._modal);
    private _confirm: ConfirmPlugin = createConfirmPlugin(this._modal);
    private _prompt: PromptPlugin = createPromptPlugin(this._modal);

    constructor(options: VlossomOptions) {
        const { colorScheme = {}, styleSet = {}, theme, radiusRatio = 1, messages = {} } = options;

        this._optionsStore.setColorScheme(colorScheme);
        this._optionsStore.setStyleSet(styleSet);
        this._optionsStore.resetMessages();
        this._optionsStore.setMessages(messages);
        this.radiusRatio = radiusRatio;

        this.setDefaultTheme(theme);
    }

    get toast(): ToastPlugin {
        return this._toast;
    }

    get modal(): ModalPlugin {
        return this._modal;
    }

    get alert(): AlertPlugin {
        return this._alert;
    }

    get confirm(): ConfirmPlugin {
        return this._confirm;
    }

    get prompt(): PromptPlugin {
        return this._prompt;
    }

    set colorScheme(colorScheme: GlobalColorSchemes) {
        this._optionsStore.setColorScheme(colorScheme);
    }

    get colorScheme(): GlobalColorSchemes {
        return this._optionsStore.colorScheme.value;
    }

    set styleSet(styleSet: GlobalStyleSets) {
        this._optionsStore.setStyleSet(styleSet);
    }

    get styleSet(): GlobalStyleSets {
        return this._optionsStore.styleSet.value;
    }

    set theme(theme: Theme) {
        this.applyTheme(theme);
        localStorageUtil.setItem(THEME_KEY, theme);
    }

    get theme(): Theme {
        return this._optionsStore.theme.value;
    }

    set radiusRatio(radiusRatio: number) {
        this._optionsStore.setRadiusRatio(radiusRatio);
        if (domUtil.isBrowser()) {
            document.documentElement.style.setProperty('--vs-radius-ratio', `${this._optionsStore.radiusRatio.value}`);
        }
    }

    get radiusRatio(): number {
        return this._optionsStore.radiusRatio.value;
    }

    set messages(messages: Partial<VlossomMessages>) {
        this._optionsStore.setMessages(messages);
    }

    get messages(): VlossomMessages {
        return this._optionsStore.messages.value;
    }

    public resetMessages() {
        this._optionsStore.resetMessages();
    }

    public toggleTheme() {
        this.theme = this._optionsStore.theme.value === 'light' ? 'dark' : 'light';
    }

    private applyTheme(theme: Theme) {
        this._optionsStore.setTheme(theme);
        if (domUtil.isBrowser()) {
            document.documentElement.classList.toggle('vs-dark', theme === 'dark');
        }
    }

    private setDefaultTheme(optionTheme?: Theme) {
        const savedTheme = localStorageUtil.getItem(THEME_KEY);
        if (savedTheme === 'light' || savedTheme === 'dark') {
            this.applyTheme(savedTheme);
            return;
        }
        if (optionTheme) {
            this.applyTheme(optionTheme);
            return;
        }

        const media = domUtil.isBrowser() ? window.matchMedia?.('(prefers-color-scheme: dark)') : undefined;
        this.applyTheme(media?.matches ? 'dark' : 'light');
        // 사용자가 테마를 고르면 저장되므로, 그 뒤로는 OS 변경을 따라가지 않는다
        media?.addEventListener?.('change', (event) => {
            if (!localStorageUtil.getItem(THEME_KEY)) {
                this.applyTheme(event.matches ? 'dark' : 'light');
            }
        });
    }
}
