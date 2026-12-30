import { expect, test, type Page } from '@playwright/test';

const fixturePath = '/e2e/index.html?fixture=modal-back-close-router.e2e';
// 되감기가 뒤늦게 이동을 취소하지 않는지 확인하기 위한 대기 시간
const SETTLE_TIME = 400;

const clickOk = (page: Page) => page.getByRole('dialog').getByRole('button').first().click();

async function expectPage(page: Page, name: string): Promise<void> {
    await expect(page.getByTestId('page')).toHaveText(name);
    await page.waitForTimeout(SETTLE_TIME);
    await expect(page.getByTestId('page')).toHaveText(name);
    expect(new URL(page.url()).hash).toBe(name === 'home' ? '#/' : `#/${name}`);
}

test.describe('모달 backClose와 vue-router', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto(fixturePath);
        await page.getByTestId('go-form').click();
        await expect(page.getByTestId('page')).toHaveText('form');
    });

    for (const [scenario, destination] of [
        ['confirm-push', 'next'],
        ['confirm-lazy', 'lazy'],
        ['enter-guarded', 'guarded'],
    ]) {
        test(`${scenario}: 확인 후 이동하고, 뒤로가기 두 번이면 처음 페이지로 돌아간다`, async ({ page }) => {
            await page.getByTestId(scenario).click();
            await clickOk(page);
            await expectPage(page, destination);

            await page.goBack();
            await expectPage(page, 'form');
            await page.goBack();
            await expectPage(page, 'home');
        });
    }

    test('confirm 후 replace하면 이동을 유지한다', async ({ page }) => {
        await page.getByTestId('confirm-replace').click();
        await clickOk(page);
        await expectPage(page, 'next');

        await page.goBack();
        await expectPage(page, 'home');
    });

    for (const [button, destination] of [
        ['close-and-push', 'next'],
        ['close-and-push-lazy', 'lazy'],
    ]) {
        test(`${button}: v-model로 닫은 직후의 이동을 취소하지 않는다`, async ({ page }) => {
            await page.getByTestId('open-modal').click();
            await page.getByTestId(button).click();
            await expectPage(page, destination);
        });
    }

    test('버튼으로 닫으면 라우터 가드를 다시 실행하지 않는다', async ({ page }) => {
        const count = await page.getByTestId('guard-count').innerText();
        await page.getByTestId('open-alert').click();
        await clickOk(page);
        await expect(page.getByRole('dialog')).toBeHidden();
        await expectPage(page, 'form');

        await expect(page.getByTestId('guard-count')).toHaveText(count);
    });

    test('가드의 confirm을 뒤로가기로 닫으면 이동하지 않는다', async ({ page }) => {
        await page.getByTestId('enter-guarded').click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.goBack();

        await expect(page.getByRole('dialog')).toBeHidden();
        await expectPage(page, 'form');
    });

    test('열린 뒤 backClose를 켜면 뒤로가기로 닫힌다', async ({ page }) => {
        await page.getByTestId('open-modal-without-back').click();
        await page.getByTestId('toggle-back-close').click();
        await page.goBack();

        await expect(page.getByTestId('modal')).toBeHidden();
        await expectPage(page, 'form');
    });

    test('열린 뒤 backClose를 끄면 뒤로가기로 닫지 않고 페이지를 이동한다', async ({ page }) => {
        await page.getByTestId('open-modal').click();
        await page.getByTestId('toggle-back-close').click();
        await page.waitForTimeout(SETTLE_TIME);
        await page.goBack();

        await expectPage(page, 'home');
        await expect(page.getByTestId('modal')).toBeVisible();
    });

    test('모달이 열린 채 새로고침한 뒤 다시 연 모달도 뒤로가기 한 번으로 닫힌다', async ({ page }) => {
        await page.getByTestId('open-modal').click();
        await expect(page.getByTestId('modal')).toBeVisible();
        await page.reload();
        await page.getByTestId('open-modal').click();
        await expect(page.getByTestId('modal')).toBeVisible();
        await page.goBack();

        await expect(page.getByTestId('modal')).toBeHidden();
        await expectPage(page, 'form');
    });
});
