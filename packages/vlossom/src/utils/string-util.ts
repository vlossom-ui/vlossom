import { kebabCase } from 'change-case';
import DOMPurify from 'dompurify';
import { customAlphabet } from 'nanoid';

export const stringUtil = {
    createID(size = 10): string {
        // element ID should not start with a number
        // https://www.w3schools.com/html/html_id.asp
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
        const nanoid = customAlphabet(chars, size);
        return nanoid();
    },
    convertToString(value: any): string {
        if (typeof value === 'string') {
            return value;
        }
        if (typeof value === 'object') {
            return JSON.stringify(value);
        }
        return String(value);
    },
    toStringSize(value: number | string): string {
        const stringValue = String(value);
        // 단위가 없는 숫자인지 확인 (정수 및 소수점 포함)
        if (/^\d+(\.\d+)?$/.test(stringValue)) {
            return `${stringValue}px`;
        }
        return stringValue;
    },
    toFileSizeFormat(bytes: number): string {
        if (bytes === 0) {
            return '0 Bytes';
        }

        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
    },
    hash(str: string): string {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash = hash & hash; // 32bit 정수로 변환
        }
        return `vs-${Math.abs(hash).toString(36)}`;
    },
    kebabCase(input: string): string {
        return kebabCase(input);
    },
    sanitizeHtml(html: string): string {
        return DOMPurify.sanitize(html);
    },
    // plain object뿐 아니라 클래스 인스턴스도 순회해야 하므로 isObject 대신 typeof로 판별
    toSearchText(value: unknown, seen = new WeakSet<object>()): string {
        if (value === null || value === undefined || typeof value === 'function') {
            return '';
        }
        if (typeof value !== 'object') {
            return String(value);
        }
        if (value instanceof Date) {
            return value.toISOString();
        }
        if (ArrayBuffer.isView(value)) {
            return '';
        }
        if (seen.has(value)) {
            return '';
        }
        seen.add(value);

        const values =
            value instanceof Map || value instanceof Set ? [...value.values()] : Object.values(value as object);
        return values
            .map((child) => stringUtil.toSearchText(child, seen))
            .filter(Boolean)
            .join(' ');
    },
};
