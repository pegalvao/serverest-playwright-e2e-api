import { test } from '../../src/fixtures';

test.describe('Seed', () => {
  test('seed', async ({ page, usuarioAutenticado: _usuario }) => {
    await page.goto('/admin/home');
  });
});
