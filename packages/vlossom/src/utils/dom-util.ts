export const domUtil = {
    isBrowser(): boolean {
        return typeof window !== 'undefined';
    },
    isViewport(element: HTMLElement): boolean {
        return element === document.documentElement || element === document.body;
    },
    getClientRect(element: HTMLElement): DOMRect {
        return element.getBoundingClientRect();
    },
    isScrollableX(element: HTMLElement): boolean {
        const style = getComputedStyle(element);
        const overflowX = style.overflowX;
        if (overflowX === 'scroll') {
            return true;
        }
        if (overflowX === 'auto') {
            return element.scrollWidth > element.clientWidth;
        }

        return false;
    },
    isScrollableY(element: HTMLElement): boolean {
        const style = getComputedStyle(element);
        const overflowY = style.overflowY;
        if (overflowY === 'scroll') {
            return true;
        }
        if (overflowY === 'auto') {
            return element.scrollHeight > element.clientHeight;
        }

        return false;
    },
};
