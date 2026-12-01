// пути, которые всегда обслуживает API (в том числе скачивание файлов по ссылке)
const apiOnly = ['/api/', '/images/', '/downloadfile/', '/socket.io', '/updateinfo',
  '/uploadavatar', '/uploadfile', '/createevent', '/lecturesall/', '/groupsnames/'];
// пути, совпадающие с маршрутами React: в API уходят только запросы не за HTML-страницей
const shared = ['/groups', '/pairs', '/wiki', '/userinfo'];

const matchesShared = (pathname) => shared.some((p) => pathname === p || pathname.startsWith(`${p}/`));

export function isApiRequest(pathname, req) {
  if (apiOnly.some((prefix) => pathname.startsWith(prefix))) return true;
  const wantsPage = (req.headers.accept || '').includes('text/html');
  return !wantsPage && matchesShared(pathname);
}

/** Правила прокси для сервера разработки Vite. */
export function proxyRules(target) {
  const rule = {
    target,
    ws: true,
    // вернуть адрес означает «не проксировать», страницу отдаст Vite
    bypass: (req) => (isApiRequest(req.url.split('?')[0], req) ? undefined : req.url),
  };
  return Object.fromEntries([...apiOnly, ...shared].map((prefix) => [prefix, rule]));
}
