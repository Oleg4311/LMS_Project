import { loadYmaps } from './ymaps';

const scripts = () => document.head.querySelectorAll('script[src*="api-maps.yandex.ru"]');

test('без ключа скрипт не подключается', async () => {
  await expect(loadYmaps('')).rejects.toThrow('no-key');
  expect(scripts()).toHaveLength(0);
});

test('с ключом скрипт подключается один раз', () => {
  const first = loadYmaps('test-key');
  expect(loadYmaps('test-key')).toBe(first);
  expect(scripts()).toHaveLength(1);
  expect(scripts()[0].src).toContain('apikey=test-key');
});
