// Интеграционные тесты API. Нужна пустая PostgreSQL в DATABASE_URL:
// перед тестами выполните `npm run dbr` или `npx sequelize db:migrate && npx sequelize db:seed:all`.
// Используются демонстрационные пользователи из сидов (пароль 1234).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { io: connect } = require('socket.io-client');
const { server, io } = require('../app');
const { sequelize } = require('../db/models');
const { safeFilePath, decodeOriginalName, FILES_DIR } = require('../utils/files');

let base;

test.before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => io.close(resolve));
  await sequelize.close();
});

async function request(url, { cookie, method = 'GET', body, form } = {}) {
  const headers = {};
  if (cookie) headers.cookie = cookie;
  if (body) headers['content-type'] = 'application/json';
  const res = await fetch(base + url, { method, headers, body: form || (body && JSON.stringify(body)) });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch { /* не JSON */ }
  return { status: res.status, data, headers: res.headers };
}

async function login(name) {
  const res = await request('/api/login', { method: 'POST', body: { login: name, password: '1234' } });
  assert.equal(res.status, 200);
  return res.headers.get('set-cookie').split(';')[0];
}

test('имена файлов не выходят за пределы каталога', () => {
  ['..', '.', '', '../app.js', '..\\app.js', 'a/b'].forEach((name) => assert.equal(safeFilePath(FILES_DIR, name), null));
  assert.equal(safeFilePath(FILES_DIR, 'лекция.pdf'), path.join(FILES_DIR, 'лекция.pdf'));
});

test('кириллица в имени загруженного файла восстанавливается', () => {
  const latin1 = Buffer.from('лекция.pdf', 'utf8').toString('latin1');
  assert.equal(decodeOriginalName(latin1), 'лекция.pdf');
  assert.equal(decodeOriginalName('plain.pdf'), 'plain.pdf');
});

test('без входа API отвечает 401, сервер не падает', async () => {
  for (const url of ['/api/events', '/api/votes', '/groups', '/groups/1', '/userinfo', '/userinfo/6', '/wiki',
    '/downloadfile/x.pdf']) {
    assert.equal((await request(url)).status, 401, url);
  }
});

test('неверные данные входа отклоняются', async () => {
  const post = (body) => request('/api/login', { method: 'POST', body });
  assert.equal((await post({ login: 'Vasja', password: 'wrong' })).status, 401);
  assert.equal((await post({ login: 'nobody', password: '1234' })).status, 400);
  assert.equal((await post({ login: 'Vasja' })).status, 400);
});

test('состав группы отдаётся без хешей паролей', async () => {
  const cookie = await login('Vasja');
  const res = await request('/groups/1', { cookie });
  assert.equal(res.status, 200);
  assert.ok(res.data[0].Users.length > 0);
  assert.ok(res.data[0].Users.every((user) => !('password' in user)));
});

test('студент не может выполнять действия преподавателя', async () => {
  const cookie = await login('DashaIvanova');
  for (const [method, url] of [['POST', '/api/votes'], ['DELETE', '/api/votes/1'], ['POST', '/createevent'],
    ['POST', '/pairs'], ['POST', '/uploadfile']]) {
    assert.equal((await request(url, { cookie, method })).status, 403, url);
  }
});

test('голосование: создание, ответ, чужой преподаватель не удаляет, автор удаляет', async () => {
  const teacher = await login('Vasja');
  const other = await login('Petya');
  const student = await login('DashaIvanova');
  const created = await request('/api/votes', {
    cookie: teacher, method: 'POST', body: { name: 'Тест', group_id: 1, data: { min: 1, max: 1, options: [{ name: 'А' }] } },
  });
  assert.equal(created.status, 201);
  const url = `/api/votes/${created.data.id}`;
  assert.equal((await request(url, { cookie: student, method: 'POST', body: { data: ['А'] } })).status, 201);
  const view = await request(url, { cookie: student });
  assert.equal(view.data.isAnswered, true);
  assert.equal((await request(url, { cookie: other, method: 'DELETE' })).status, 403);
  assert.equal((await request(url, { cookie: teacher, method: 'DELETE' })).status, 200);
  assert.equal((await request(url, { cookie: teacher })).status, 404);
});

test('вики отдаёт страницы с текстом', async () => {
  const cookie = await login('Vasja');
  const res = await request('/wiki', { cookie });
  assert.equal(res.data.length, 6);
  assert.ok(res.data.every((page) => page.name && page.page.startsWith('# ')));
});

test('пары сохраняются и читаются', async () => {
  const cookie = await login('Vasja');
  const data = [[['А Б', 'В Г']]];
  assert.equal((await request('/pairs', { cookie, method: 'POST', body: { data, group_id: 1, group_name: 'T' } })).status, 200);
  const all = await request('/pairs', { cookie });
  assert.deepEqual(JSON.parse(all.data.at(-1).data), data);
});

test('лекция: загрузка файла с кириллицей и скачивание', async () => {
  const cookie = await login('Vasja');
  const form = new FormData();
  form.append('file', new Blob(['%PDF-1.4 test'], { type: 'application/pdf' }), 'тестовая лекция.pdf');
  form.append('name', 'Тестовая лекция');
  form.append('group_id', '2');
  form.append('url', 'https://example.com');
  assert.equal((await request('/uploadfile', { cookie, method: 'POST', form })).status, 201);
  const list = await request('/lecturesall/2', { cookie });
  assert.equal(list.data.at(-1).Files[0].name, 'тестовая лекция.pdf');
  const file = await request(`/downloadfile/${encodeURIComponent('тестовая лекция.pdf')}`, { cookie });
  assert.equal(file.data, '%PDF-1.4 test');
  assert.equal((await request('/downloadfile/..%2Fapp.js', { cookie })).status, 400);
  assert.equal((await request('/downloadfile/no-such-file', { cookie })).status, 404);
});

test('чаты: «Сохранённые сообщения» не дублируются, чужой чат недоступен', async () => {
  const me = await login('LenPetrova');
  const other = await login('EvgeniiMoroz');
  const open = () => request('/api/chats', { cookie: me, method: 'POST', body: { userId: 7 } });
  const first = await open();
  const second = await open();
  assert.equal(first.status, 200);
  assert.equal(second.data.id, first.data.id);
  assert.equal((await request(`/api/chats/${first.data.id}`, { cookie: me })).status, 200);
  assert.equal((await request(`/api/chats/${first.data.id}`, { cookie: other })).status, 404);
});

function socketFor(cookie) {
  return connect(base, { transports: ['websocket'], extraHeaders: cookie ? { cookie } : {}, reconnection: false });
}

const once = (socket, event) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error(`нет события ${event}`)), 5000);
  socket.once(event, (value) => { clearTimeout(timer); resolve(value); });
});

test('сокет: без входа не подключиться; сообщение доходит собеседнику от имени отправителя', async (t) => {
  const anonymous = socketFor();
  t.after(() => anonymous.close());
  assert.equal((await once(anonymous, 'connect_error')).message, 'unauthorized');

  const aCookie = await login('FedotGrig');
  const bCookie = await login('SerafimaSemenova');
  const mine = await request('/api/chats', { cookie: aCookie, method: 'POST', body: { userId: 10 } });
  const theirs = await request('/api/chats', { cookie: bCookie, method: 'GET' });
  const a = socketFor(aCookie);
  const b = socketFor(bCookie);
  t.after(() => { a.close(); b.close(); });
  await Promise.all([once(a, 'connect'), once(b, 'connect')]);
  b.emit('join_contact', { chatId: theirs.data.chats.at(-1).id });
  await new Promise((resolve) => setTimeout(resolve, 500));

  const received = once(b, 'receive_message');
  a.emit('send_message', { chatId: mine.data.id, message: 'привет', user_id: 1, user_name: 'Vasja' });
  const message = await received;
  assert.equal(message.message, 'привет');
  assert.equal(message.user_name, 'FedotGrig');
  assert.equal(message.user_id, 9);
});
