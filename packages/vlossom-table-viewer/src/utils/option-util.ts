import type { VsTableViewerOption, VsTableViewerPathArgs } from '@/components/vs-table-viewer/types';

type ResolvedValue<T> = T extends (value: any) => infer R ? R : T;

/** 값을 받는 함수로 지정한 옵션까지 계산한 결과 */
export type ResolvedOption = {
    [K in keyof Omit<VsTableViewerOption, 'formatter' | 'path'>]: ResolvedValue<VsTableViewerOption[K]>;
} & Pick<VsTableViewerOption, 'formatter'>;

export type OptionResolver = (args: VsTableViewerPathArgs) => ResolvedOption;

function isIndexSegment(segment: string): boolean {
    return segment.startsWith('[') && segment.endsWith(']');
}

export function isPathMatched(optionPath: string[], path: string[]): boolean {
    if (optionPath.length !== path.length) {
        return false;
    }
    return optionPath.every((optionSegment, index) => {
        const segment = path[index]!;
        if (optionSegment === segment) {
            return true;
        }
        if (!isIndexSegment(optionSegment) || !isIndexSegment(segment)) {
            return false;
        }
        // '[]'는 모든 항목, '[0,2]'는 나열한 항목에 적용한다
        const indices = optionSegment.slice(1, -1).replace(/\s+/g, '');
        return indices === '' || indices.split(',').includes(segment.slice(1, -1));
    });
}

function createMatcher({ path }: VsTableViewerOption): (args: VsTableViewerPathArgs) => boolean {
    if (typeof path === 'function') {
        return path;
    }
    // 값의 경로는 항상 최상위를 뜻하는 ''로 시작한다
    const optionPaths = path.split('|').map((item) => (item === '' ? [''] : ['', ...item.split('.')]));
    return (args) => optionPaths.some((optionPath) => isPathMatched(optionPath, args.path));
}

export function createOptionResolver(options: VsTableViewerOption[]): OptionResolver {
    const entries = options.map((option) => {
        const { path: _path, type, formatter, ...rest } = option;
        return { isMatched: createMatcher(option), fixed: { type, formatter }, rest: Object.entries(rest) };
    });

    return (args) => {
        const result: Record<string, unknown> = {};
        const assign = ([key, value]: [string, unknown]) => {
            if (value !== undefined) {
                result[key] = value;
            }
        };
        // 뒤에 적은 옵션이 우선한다
        entries
            .filter(({ isMatched }) => isMatched(args))
            .forEach(({ fixed, rest }) => {
                Object.entries(fixed).forEach(assign);
                rest.forEach(([key, value]) => assign([key, typeof value === 'function' ? value(args.value) : value]));
            });
        return result as ResolvedOption;
    };
}
