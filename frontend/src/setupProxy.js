const { createProxyMiddleware } = require('http-proxy-middleware');

const target = process.env.BACKEND_URL || 'http://localhost:3100';

// пути, которые всегда обслуживает API (в том числе скачивание файлов по ссылке)
const apiOnly = ['/api/', '/images/', '/downloadfile/', '/socket.io', '/updateinfo',
  '/uploadavatar', '/uploadfile', '/createevent', '/lecturesall/', '/groupsnames/'];
// пути, совпадающие с маршрутами React: в API уходят только запросы не за HTML-страницей
const shared = ['/groups', '/pairs', '/wiki', '/userinfo'];

function isApiRequest(pathname, req) {
  if (apiOnly.some((prefix) => pathname.startsWith(prefix))) return true;
  const wantsPage = (req.headers.accept || '').includes('text/html');
  return !wantsPage && shared.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

module.exports = function setupProxy(app) {
  app.use(createProxyMiddleware(isApiRequest, { target, ws: true }));
};

module.exports.isApiRequest = isApiRequest;
