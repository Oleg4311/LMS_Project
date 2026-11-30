# LMS: система управления обучением

Учебный командный проект, 9–20 января 2023 года (по датам коммитов). Веб-приложение для учебной группы с двумя ролями, преподаватель и студент. Названия, тексты вики и контакты в приложении вымышлены.

## Что есть в приложении

- вход по логину и паролю, сессии на сервере;
- календарь событий и назначение код-ревью студенту (преподаватель);
- материалы лекций: ссылка на видео и файлы PDF/ZIP/RAR по группам;
- личные и групповые чаты на Socket.IO;
- голосования с диаграммой результатов;
- расписание пар для парного программирования;
- списки групп, профили с аватаром;
- вики и страница контактов с картами Яндекса.

## Стек

- Бэкенд: Node.js, Express, Sequelize, PostgreSQL, express-session, Socket.IO, Multer, bcrypt.
- Фронтенд: React 18 (Create React App), Redux, React Router, MUI, react-big-calendar, Chart.js.

## Команда

| Участник | Имя в истории коммитов |
| --- | --- |
| [Oleg4311](https://github.com/Oleg4311), Олег, full-stack разработчик | Oleg, Oleg Belii |
| [osolomennikova](https://github.com/osolomennikova) | Olity, Olga Solomennikova |
| [yardanilenko](https://github.com/yardanilenko) | Yaroslav, Yaroslav Danilenko |

Вклад каждого участника виден в истории коммитов. Состояние проекта до доработок отмечено тегом [`original`](https://github.com/Oleg4311/learning-management-system/tree/original).

## Запуск

Нужны Node.js (CI использует 22) и PostgreSQL.

1. База данных, например в Docker:

   ```bash
   docker run -d --name lms-db -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD=change-me -e POSTGRES_DB=lms postgres:16-alpine
   ```

2. Бэкенд (порт 3100):

   ```bash
   cd backend
   npm ci
   cp .env.example .env              # укажите DATABASE_URL и SECRET
   npx sequelize db:migrate
   npx sequelize db:seed:all
   npm run dev
   ```

   `npm run dbr` пересоздаёт базу с нуля: **удаляет** базу из `DATABASE_URL`.

3. Фронтенд (порт 3000), в другом терминале:

   ```bash
   cd frontend
   npm ci
   cp .env.example .env.local        # по желанию: ключ Яндекс Карт, адрес бэкенда
   npm start
   ```

Демонстрационные пользователи (вымышленные) и их общий пароль заданы в [`backend/db/seeders/2-User.js`](backend/db/seeders/2-User.js). Преподаватель, например `Vasja`; студент `DashaIvanova`. Эти данные только для локального запуска.

### Переменные окружения

| Переменная | Где | Назначение |
| --- | --- | --- |
| `DATABASE_URL` | backend | подключение к PostgreSQL |
| `SECRET` | backend | подпись cookie сессии; без него ключ случайный на каждый запуск |
| `PORT` | backend | порт API, по умолчанию 3100 |
| `CLIENT_ORIGIN` | backend | разрешённый адрес фронтенда для Socket.IO |
| `BACKEND_URL` | frontend | куда dev-сервер проксирует запросы |
| `REACT_APP_YANDEX_MAPS_API_KEY` | frontend, при сборке | ключ Яндекс Карт; без него вместо карт выводится пояснение |

Ключ карт виден в собранном фронтенде, поэтому его нужно ограничивать по HTTP Referer в кабинете разработчика.

## Тесты

```bash
cd backend && npm test                          # нужна PostgreSQL с миграциями и сидами; тесты пишут в неё данные
cd frontend && npm test -- --watchAll=false     # формирование пар и загрузка карт
```

CI на GitHub Actions запускает оба набора и сборку фронтенда.

## Доработки после проекта (2026, с помощью Claude Code)

- API и сокеты требуют входа; действия преподавателя (события, лекции, пары, создание и удаление голосований) закрыты для студентов; удалить голосование может только автор.
- Сервер больше не падает на запросах без сессии и не оставляет запросы без ответа при ошибках.
- Ответ со составом группы больше не содержит хеши паролей; чужой чат нельзя прочитать или писать в него.
- Закрыт выход за пределы каталога при скачивании файлов; имя и расширение аватара задаёт сервер.
- Исправлены: кириллица в именах загружаемых файлов, дубли чата «Сохранённые сообщения», переход на страницу входа без сессии, скрытие пароля в форме входа, ошибки на страницах преподавателя без группы.
- Тексты вики и контакты заменены вымышленными; страницы вики теперь берутся из базы.
- Адреса `localhost:3100` в коде заменены на dev-прокси; ключ Яндекс Карт вынесен в переменную сборки.
- Удалены неиспользуемые файлы, добавлены `.env.example`, тесты и CI.

## Ограничения

- Это учебный прототип: проверялся только локальный запуск, продакшен-развёртывания нет.
- Вики только для чтения: редактора страниц нет.
- Проверки прав неполные: любой вошедший пользователь видит профили и составы групп, голосования другой группы доступны по идентификатору, повторный голос через API не блокируется.
- Файлы лекций с одинаковыми именами перезаписывают друг друга.
- Входные данные почти не валидируются, защиты от подбора пароля нет.
- Аватарки-заглушки и часть картинок грузятся с внешних сайтов и могут быть недоступны.
- Карты с настоящим ключом после выноса в переменную не проверялись.
- В проверке чата в браузере (автоматический ввод) русское сообщение дважды сохранилось без последнего слова, английское полностью; причина не выяснена, поле ввода сторонней библиотеки не менялось.
- Зависимости 2023 года не обновлялись; в коде остаются предупреждения ESLint.

## English

A student team project (January 9–20, 2023): a small learning management system with teacher and student roles — calendar and code review scheduling, lecture materials, real-time chats (Socket.IO), polls, pair programming schedule, profiles and a wiki. Stack: Express, Sequelize, PostgreSQL; React 18, Redux, MUI.

Team (see commit history): [Oleg4311](https://github.com/Oleg4311) (full-stack developer), [osolomennikova](https://github.com/osolomennikova), [yardanilenko](https://github.com/yardanilenko).

To run: start PostgreSQL; in `backend` run `npm ci`, create `.env`, run the Sequelize migrations and seeds, then `npm run dev`; in `frontend` run `npm ci && npm start`. The 2026 cleanup (authentication checks, bug fixes, tests, CI) was done with Claude Code. Names, wiki texts and contacts in the app are fictional. This is a prototype: access control and input validation are incomplete, and the maps were not verified with a real API key.
