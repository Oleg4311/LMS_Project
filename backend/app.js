require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');
const express = require('express');
require('@babel/register');

const app = express();
const morgan = require('morgan');
const path = require('path');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const dbCheck = require('./db/dbCheck');
const cors = require("cors");
const http = require('http');
const {Server} = require('socket.io');
const attachChat = require('./socket');
const { requireAuth } = require('./middleware/auth');
const { FILES_DIR, IMAGES_DIR } = require('./utils/files');


// импорт роутов
const eventsRouter = require('./routes/events');
const groupsRouter = require('./routes/groups');
const groupRouter = require('./routes/group');
const votesRouter = require('./routes/votes');
const userinfoRoutes = require('./routes/userinfoRoutes');
const groupChatsRouter = require('./routes/groupChats');
const chatsRouter = require('./routes/chats');
const searchRouter = require('./routes/search');
const wikiRouter = require('./routes/wiki');
const arrayPairs = require('./routes/arrayPairs');
const loginRoutes = require('./routes/login');
const logoutRoutes = require('./routes/logout');
const avatarupload = require('./routes/avatarupload');
const createEventsRoutes = require('./routes/createEvents');
const fileupload = require('./routes/fileupload');
const lecturesall = require('./routes/lecturesall');
const downloadfile = require('./routes/downloadfile');


// каталоги загрузок не хранятся в git
[FILES_DIR, IMAGES_DIR].forEach((dir) => fs.mkdirSync(dir, { recursive: true }));

if (!process.env.SECRET) {
  console.warn('SECRET не задан: используется случайный ключ, сессии не переживут перезапуск.');
}

const sessionMiddleware = session({
  name: 'myLmsCookie',
  store: new FileStore({ path: path.join(__dirname, 'sessions'), logFn: () => {} }),
  secret: process.env.SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 10,
    httpOnly: true,
    sameSite: 'lax',
  },
});

app.use('/images', express.static(IMAGES_DIR))
app.use(express.static(path.join(__dirname, 'public')));
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(sessionMiddleware);
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  }
});
attachChat(io, sessionMiddleware);

app.use('/', loginRoutes);
app.use('/', logoutRoutes);
// всё, что объявлено ниже, доступно только после входа
app.use(requireAuth);
app.use('/', eventsRouter);
app.use('/', votesRouter);
app.use('/', groupsRouter);
app.use('/', groupRouter);
app.use('/', userinfoRoutes);
app.use('/', groupChatsRouter);
app.use('/', chatsRouter);
app.use('/', searchRouter);
app.use('/', wikiRouter);
app.use('/', arrayPairs);
app.use('/', avatarupload);
app.use('/', createEventsRoutes);
app.use('/', fileupload);
app.use('/', lecturesall);
app.use('/', downloadfile);


const PORT = process.env.PORT || 3100;

if (require.main === module) {
  // вызов функции проверки соединения с базой данных
  dbCheck();
  server.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT} `);
  });
}

module.exports = { app, server, io };
