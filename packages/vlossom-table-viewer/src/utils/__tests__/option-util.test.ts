import { describe, expect, it } from 'vitest';
import { isPathMatched } from '../option-util';

// 기존 @vlossom/table-viewer 0.x의 경로 비교 규칙과 같아야 한다
describe('isPathMatched', () => {
    it.each([
        ['길이가 짧으면', ['users'], ['users', 'profile'], false],
        ['길이가 길면', ['users', 'profile', 'extra'], ['users', 'profile'], false],
        ['같으면', ['users', 'profile'], ['users', 'profile'], true],
        ['다르면', ['users', 'settings'], ['users', 'profile'], false],
        ['모든 항목을 뜻하는 []이면', ['users', '[]', 'name'], ['users', '[0]', 'name'], true],
        ['나열한 순서에 있으면', ['users', '[0,1,2]', 'name'], ['users', '[0]', 'name'], true],
        ['나열한 순서에 없으면', ['users', '[1,2,3]', 'name'], ['users', '[0]', 'name'], false],
        ['공백을 넣어 나열해도', ['users', '[0, 1, 2]', 'name'], ['users', '[1]', 'name'], true],
        ['배열이 아닌 경로를 항목과 비교하면', ['users', 'profile', 'name'], ['users', '[0]', 'name'], false],
        ['[]를 객체의 키와 비교하면', ['users', '[]'], ['users', 'name'], false],
    ])('%s', (_, optionPath, path, expected) => {
        expect(isPathMatched(optionPath, path)).toBe(expected);
    });
});
