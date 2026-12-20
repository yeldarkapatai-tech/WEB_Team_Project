# Almaty Travel — сайт турагентства

Клиент-серверное веб-приложение турагентства: каталог туров с поиском, фильтром по категориям и сортировкой, форма заявки на бронирование, переключение светлой и тёмной темы и админ-панель для управления турами и заявками. Туры и заявки хранятся в PostgreSQL и остаются после перезапуска сервера.

Проект выполнен в рамках финального задания **Fundamentals of Web Technologies (CSS 2001)** как развитие Midterm 1 (HTML + CSS) и Midterm 2 (JavaScript).

- **GitHub:** https://github.com/yeldarkapatai-tech/WEB_Team_Project.git
- **Презентация:** [docs/presentation.pdf](docs/presentation.pdf)

## 2. Команда

| # | Участник | Зона ответственности |
|---|----------|----------------------|
| 1 | Miras | Главная страница: `index.html`, `home.css`, `home.js`; тема (светлая/тёмная) и кнопка «наверх» — `theme.js` |
| 2 | Asylbek | Страница туров: `tours.html`, `tours.css`, `tours.js` (загрузка через fetch, поиск, фильтр, сортировка) |
| 3 | Yeldar | Страница About: `about.html`, `about.css`, `about.js` (модальное окно); бургер-меню — `navigation.js` |
| 4 | Alikhan | Страница Contact: `contacts.html`, `contacts.css`, `contacts.js` (проверка формы, счётчик символов, отправка `POST /api/bookings`) |
| — | Вся команда | Сервер, база данных и админ-панель: `server.js`, `db.js`, `setup.js`, `database/`, `admin.html`, `admin.js` |

## 3. Таблица исправлений (Fixes)

| Что было не так | Что изменили | Файлы |
|-----------------|--------------|-------|
| Карточки туров брались из массива в `data.js` | Карточки загружаются через `fetch("/api/tours")` с сообщениями «Loading…» и об ошибке; поиск, фильтр и сортировка работают | `public/js/tours.js`, `public/js/home.js` |
| Форма ничего не сохраняла | После проверки в браузере форма отправляется через `fetch` (`POST /api/bookings`); сервер проверяет данные ещё раз и отвечает `400` с текстом ошибки | `public/js/contacts.js`, `server.js` |
| Не было сервера и базы данных | Добавлены Express-сервер с 5 маршрутами и PostgreSQL с двумя таблицами | `server.js`, `db.js`, `database/` |
| Не было страницы управления | Добавлена админ-панель: список заявок, добавление и удаление туров | `public/admin.html`, `public/js/admin.js`, `public/css/admin.css` |
| Бургер-меню должно закрываться после нажатия на ссылку | Меню закрывается при клике на ссылку и по клавише Esc | `public/js/navigation.js` |
| Тема должна сохраняться на всех страницах | Выбор темы хранится в `localStorage` и применяется на каждой странице | `public/js/theme.js` |
| Пароль к базе не должен попадать в репозиторий | Пароль хранится только в `.env`; в репозитории лежит `.env.example`, а `.env` добавлен в `.gitignore` | `.gitignore`, `.env.example` |

## 4. Запуск на новом компьютере

Нужны **Node.js 18+** и **PostgreSQL 13+**. При установке PostgreSQL запомните пароль пользователя `postgres`.

### Вариант А — Windows, один клик

1. Скачайте проект (`git clone https://github.com/yeldarkapatai-tech/AlmatyTravel.git`) или ZIP с GitHub и полностью распакуйте его.
2. Дважды нажмите `START.bat`. При первом запуске он установит пакеты, спросит пароль PostgreSQL (при вводе символы не видны), создаст базу `almaty_travel`, две таблицы и 12 туров, запишет файл `.env` и запустит сайт.
3. Сайт откроется на http://localhost:3000. Окно терминала нужно держать открытым.
4. Админ-панель: http://localhost:3000/admin.html или файл `OPEN_ADMIN.bat`.

### Вариант Б — вручную (любая система)

1. Скачайте проект:

```powershell
git clone https://github.com/yeldarkapatai-tech/AlmatyTravel.git
cd AlmatyTravel
```

2. Установите зависимости:

```powershell
npm install
```

3. Создайте файл настроек и впишите свой пароль в `DB_PASSWORD`:

```powershell
Copy-Item .env.example .env
```

4. Создайте базу, таблицы и туры:

```powershell
createdb -U postgres almaty_travel
psql -U postgres -d almaty_travel -f database/schema.sql
psql -U postgres -d almaty_travel -f database/seed.sql
```

5. Запустите сервер:

```powershell
npm start
```

Сайт откроется на http://localhost:3000, админ-панель — на http://localhost:3000/admin.html (в меню ссылки на неё нет). Без запущенной PostgreSQL страницы откроются, но API вернёт `500`. Файл `.env` в репозиторий не попадает.

## 5. API

Все маршруты работают с JSON. Базовый адрес: `http://localhost:3000`.

| Метод и маршрут | Назначение | Тело запроса | Успех | Ошибки |
|-----------------|------------|--------------|-------|--------|
| `GET /api/tours` | Список всех туров | — | `200 OK` — массив | `500` |
| `POST /api/tours` | Добавление тура (админ-панель) | `name`, `category`, `region`, `meta`, `description`, `price`, `image` | `201 Created` — созданный тур | `400`, `500` |
| `DELETE /api/tours/:id` | Удаление тура по `id` | — | `204 No Content` | `404`, `500` |
| `POST /api/bookings` | Приём заявки из формы `contacts.html` | `name`, `phone`, `email`, `date`, `guests`, `wishes` | `201 Created` — сохранённая заявка | `400`, `500` |
| `GET /api/bookings` | Список заявок для админ-панели | — | `200 OK` — массив | `500` |

Пример ответа `400 Bad Request` при пустом теле запроса:

```json
{ "error": "Enter a name (2–100 characters)." }
```

Проверки на сервере для `POST /api/bookings`: имя 2–100 символов; телефон в формате `+7 700 000 00 00`; корректный email; дата — сегодня или позже; число гостей от 1 до 10; пожелания не длиннее 300 символов. Для `POST /api/tours`: категория одна из `beach`, `city`, `nature`, цена — целое число больше нуля, фото из списка доступных.

| Код | Когда | Тело ответа |
|-----|-------|-------------|
| `400` | Неверные или пустые поля, неправильный JSON | `{"error": "Текст ошибки"}` |
| `404` | Удаляемый тур не найден; неизвестный маршрут `/api/...` | `{"error": "Tour not found."}` |
| `500` | Ошибка при работе с БД; подробности пишутся в терминал через `console.error` | `{"error": "The server could not complete the request. Please try again."}` |

## 6. База данных

Схема описана в [database/schema.sql](database/schema.sql), данные — в [database/seed.sql](database/seed.sql) (12 туров).

**`tours`** — карточки туров

| Поле | Тип | Ограничения |
|------|-----|-------------|
| `id` | `SERIAL` | `PRIMARY KEY` |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `category` | `VARCHAR(30)` | `NOT NULL`, `CHECK (category IN ('beach', 'city', 'nature'))` |
| `region` | `VARCHAR(60)` | `NOT NULL` |
| `meta` | `VARCHAR(120)` | `NOT NULL` — длительность и условия |
| `description` | `TEXT` | `NOT NULL` |
| `price` | `INTEGER` | `NOT NULL`, `CHECK (price > 0)` — цена в тенге |
| `image` | `VARCHAR(200)` | `NOT NULL DEFAULT ''` — путь к фото |

**`bookings`** — заявки из формы

| Поле | Тип | Ограничения |
|------|-----|-------------|
| `id` | `SERIAL` | `PRIMARY KEY` |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `phone` | `VARCHAR(25)` | `NOT NULL` |
| `email` | `VARCHAR(150)` | `NOT NULL` |
| `travel_date` | `DATE` | `NOT NULL` |
| `guests` | `INTEGER` | `NOT NULL`, `CHECK (guests BETWEEN 1 AND 10)` |
| `wishes` | `VARCHAR(300)` | `NOT NULL DEFAULT ''` |
| `created_at` | `TIMESTAMP` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |

Защита от SQL-инъекций: все запросы с данными посетителя выполняются через параметры драйвера `pg` (`pool.query("... WHERE id = $1", [id])`), строки в SQL не склеиваются.

## 7. Технологический стек

| Слой | Технология | Назначение |
|------|------------|------------|
| Сервер | Node.js ≥ 18, Express 4 | Раздача статики из `public/`, JSON API |
| База данных | PostgreSQL, пакет `pg` (`pg.Pool`) | Таблицы `tours` и `bookings` |
| Конфигурация | `dotenv` | Параметры БД и порт из `.env` |
| Клиент | HTML5, CSS3, JavaScript | Без фреймворков и готовых шаблонов |

**Соблюдённые ограничения:**
- не используются React, Vue, Firebase, конструкторы сайтов и готовые шаблоны;
- только зависимости `express`, `pg`, `dotenv`;
- `const` / `let` вместо `var`, строгое сравнение `===`;
- обработчики событий через `addEventListener`, атрибутов `onclick` в HTML нет;
- текст посетителя выводится через `textContent`, `innerHTML` для данных не используется;
- все SQL-запросы с данными посетителя параметризованы (`$1`, `$2`, …).

## 8. Структура проекта

```
AlmatyTravel/
├── public/                  сайт (раздаётся через express.static)
│   ├── index.html           главная
│   ├── tours.html           туры: поиск, фильтр, сортировка
│   ├── about.html           о компании, модальное окно
│   ├── contacts.html        форма заявки
│   ├── admin.html           админ-панель
│   ├── photo-credits.html   авторы фотографий
│   ├── css/                 style.css + стили страниц
│   ├── js/                  common.js, navigation.js, theme.js + скрипты страниц
│   ├── img/                 фотографии туров и иконки
│   └── fonts/               локальные шрифты Manrope и Unbounded
├── database/
│   ├── schema.sql           таблицы tours и bookings
│   └── seed.sql             12 туров
├── docs/
│   └── presentation.pdf     презентация для защиты
├── db.js                    пул соединений pg.Pool
├── server.js                Express, статика, 5 маршрутов API
├── setup.js                 первая настройка БД для START.bat
├── START.bat                запуск в один клик (Windows)
├── OPEN_ADMIN.bat           открывает админ-панель
├── START_HERE.txt           краткая инструкция
├── package.json
├── package-lock.json
├── .env.example             шаблон настроек (без пароля)
├── .gitignore               исключает node_modules/, .env
└── README.md
```

## 9. Админ-панель

Страница `public/admin.html`, логика в `public/js/admin.js`.

- **Заявки** — список из `GET /api/bookings`.
- **Добавление тура** — форма; при ответе `201` тур появляется в каталоге, при `400` показывается текст ошибки.
- **Удаление** — кнопка Delete у каждого тура: подтверждение через `confirm`, затем `DELETE /api/tours/:id`.
- Вход по заданию не нужен. Ссылки на админ-панель в меню сайта нет.

## 10. Лицензия

Учебный проект. Фотографии: см. [photo-credits.html](public/photo-credits.html).
