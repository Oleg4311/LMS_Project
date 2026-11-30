const { isApiRequest } = require('../setupProxy');

const page = { headers: { accept: 'text/html,application/xhtml+xml' } };
const data = { headers: { accept: '*/*' } };

test.each(['/userinfo/6', '/groups/1', '/pairs/1', '/wiki'])('%s: страница остаётся в React, данные идут в API', (path) => {
  expect(isApiRequest(path, page)).toBe(false);
  expect(isApiRequest(path, data)).toBe(true);
});

test('скачивание по ссылке уходит в API, прочие страницы нет', () => {
  expect(isApiRequest('/downloadfile/a.pdf', page)).toBe(true);
  expect(isApiRequest('/calendar', data)).toBe(false);
});
