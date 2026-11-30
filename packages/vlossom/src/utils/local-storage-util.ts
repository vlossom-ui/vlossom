import { domUtil } from './dom-util';

// Safari 프라이빗 모드나 sandbox iframe처럼 storage가 차단된 환경에서는 접근만으로 예외가 발생한다
export const localStorageUtil = {
    getItem(key: string): string | null {
        try {
            return domUtil.isBrowser() ? localStorage.getItem(key) : null;
        } catch {
            return null;
        }
    },
    setItem(key: string, value: string): boolean {
        try {
            if (!domUtil.isBrowser()) {
                return false;
            }
            localStorage.setItem(key, value);
            return true;
        } catch {
            return false;
        }
    },
};
