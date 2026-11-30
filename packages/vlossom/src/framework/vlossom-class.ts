import {
    THEME_KEY,
    type GlobalColorSchemes,
    type GlobalStyleSets,
    type VlossomMessages,
    type Theme,
    type VlossomOptions,
} from '@/declaration';
import { useOptionsStore } from '@/stores';
import { domUtil } from '@/utils';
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

// Safari 프라이빗 모드나 sandbox iframe처럼 storage가 차단된 환경에서는 접근만으로 예외가 발생한다
function readStorage(key: string): string | null {
    try {
        return domUtil.isBrowser() ? localStorage.getItem(key) : null;
    } catch {
        return null;
    }
}

function writeStorage(key: string, value: string) {
    try {
        if (domUtil.isBrowser()) {
            localStorage.setItem(key, value);
        }
    } catch {
        // 저장할 수 없으면 현재 세션에서만 테마를 유지한다
    }
}

export class Vlossom {
    private _optionsStore = useOptionsStore();
    private _toast: ToastPlugin = createToastPlugin();
    private _modal: ModalPlugin = createModalPlugin();
    private _alert: AlertPlugin = createAlertPlugin(this._modal);
    private _confirm: ConfirmPlugin = createConfirmPlugin(this._modal);
    private _prompt: PromptPlugin = createPromptPlugin(this._modal);

    constructor(options: VlossomOptions) {
        const { colorScheme = {}, styleSet = {}, theme = 'light', radiusRatio = 1, messages = {} } = options;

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
        this._optionsStore.setTheme(theme);
        if (domUtil.isBrowser()) {
            document.documentElement.classList.toggle('vs-dark', theme === 'dark');
        }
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
        writeStorage(THEME_KEY, this.theme);
    }

    private setDefaultTheme(optionTheme: Theme) {
        const savedTheme = readStorage(THEME_KEY);
        const prefersDark = domUtil.isBrowser() && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;
        if (savedTheme === 'dark' || (!savedTheme && (prefersDark || optionTheme === 'dark'))) {
            this.theme = 'dark';
        }
    }
}
