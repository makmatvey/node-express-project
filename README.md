# PARRA — учебная платформа для учеников и учителей

![Node.js](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-CommonJS-F7DF1E?logo=javascript&logoColor=F7DF1E)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)
[![CI/CD](https://github.com/makmatvey/node-express-project/actions/workflows/ci.yml/badge.svg)](https://github.com/makmatvey/node-express-project/actions/workflows/ci.yml)

**PARRA — твой учебный день в одном месте.** Расписание, домашние задания, оценки, учебные материалы и подготовка к ЦТ/ЦЭ в едином интерфейсе с кабинетами ученика и учителя.

Учебный проект на Node.js и Express: HTML/CSS-интерфейс с загрузкой учебных данных через API, JSON-хранилище, HTTP-тестирование и сборка Docker-образа через GitHub Actions.

> 🚧 **В разработке.** API подключено для всех 11 сущностей. Главные страницы, расписание, дневник, ДЗ, оценки, журнал, предметы и материалы читают данные через API. Фильтры и переходы к конкретным записям работают. Сохранение форм через интерфейс, авторизация, квизы и отдельная страница аналитики пока не реализованы.

## 🛠 Технологический стек

- **Сервер:** Node.js 24, Express 5.
- **Язык:** JavaScript, модули CommonJS.
- **Интерфейс:** HTML5, собственные стили CSS, SVG-иллюстрации.
- **Данные:** JSON-файлы и модули получения, добавления, изменения, удаления, поиска и сортировки записей.
- **Тестирование:** встроенный `node:test`, HTTP smoke test.
- **Инфраструктура:** Docker, GitHub Actions, GitHub Container Registry.

## 📂 Структура проекта

Пути указаны относительно корня Git-репозитория — локально это папка `source/`.

```text
.
├── .github/workflows/ci.yml  # Проверки, сборка и публикация образа
├── config/
│   └── config.js            # Порт и путь к статическим файлам
├── controllers/             # Контроллеры для работы с данными
├── data/
│   ├── attendance/          # Посещаемость
│   ├── classes/             # Классы
│   ├── grades/              # Оценки
│   ├── homework/            # Домашние задания
│   ├── lessons/             # Уроки
│   ├── materials/           # Учебные материалы
│   ├── students/            # Ученики
│   ├── subjects/            # Предметы
│   ├── teachers/            # Учителя
│   ├── topics/              # Темы
│   ├── users/               # Пользователи
│   └── index.js             # Общий экспорт модулей данных
├── public/
│   ├── assets/              # SVG-иллюстрации
│   ├── css/                 # Стили интерфейса
│   ├── html/                # Страницы кабинетов и служебные экраны
│   └── index.html           # Главная ученика
├── routes/                  # Отдельный файл маршрутов для каждой сущности
├── test/
│   └── smoke.test.js        # Проверка HTTP-ответов приложения
├── utils/                   # Вспомогательные функции
├── .nvmrc                   # Версия Node.js
├── Dockerfile
├── package.json
└── server.js                # Точка входа Express
```

В каждой папке сущности внутри `data/` находятся JavaScript-модуль и JSON-файл. Отдельная СУБД для текущего проекта не требуется. Изменения через API сохраняются в JSON. Клиент передаёт фильтры в query-параметрах, а сервер выбирает нужные записи. Оценки и посещаемость можно фильтровать по классу, предмету и учителю через связанный урок.

Путь запроса на сервере: `server.js` → файл в `routes/` → функция в `controllers/` → модуль в `data/` → JSON-файл. Например, `GET /api/homework/1` попадает в `getHomeworkByIdHandler`, который вызывает `getHomeworkById(1)` и отправляет результат клиенту.

Клиент устроен по примеру `nodeexpress crud`: формы, заголовки таблиц и пустые контейнеры находятся в HTML. Общие функции размещены в `public/js/app.js`, а разделы имеют отдельные скрипты: `homework.js`, `schedule.js`, `grades.js`, `journal.js`, `materials.js`, `subjects.js`, `dashboard.js`. Каждый скрипт проверяет свой контейнер через `document.querySelector()` и запускает функцию вроде `loadHomework()`.

Например, `loadHomework()` читает выбранные поля, отправляет `GET /homework?classId=1&subjectId=1&status=open`, получает `{ count, items }` и заполняет `#homeworkList` карточками через `.map().join("")`. Страница загружает свои записи и справочники для подписей; общая загрузка всех 10 коллекций удалена. `escapeHtml()` защищает вывод текста из JSON.

## API

Для каждой сущности доступны пять операций:

| Метод | Маршрут | Результат |
| --- | --- | --- |
| GET | `/api/:resource` | Список `{ count, items }`, поиск, фильтры и сортировка |
| GET | `/api/:resource/:id` | Запись `{ ok, item }` или 404 |
| POST | `/api/:resource` | Создание, 201; тело — JSON-объект |
| PUT | `/api/:resource/:id` | Обновление полей; тело — JSON-объект |
| DELETE | `/api/:resource/:id` | Удаление записи |

Ресурсы: `homework`, `students`, `teachers`, `classes`, `subjects`, `topics`, `lessons`, `grades`, `attendance`, `materials`, `users`.

Примеры: `/api/homework?classId=1&status=open&sortBy=dueDate`, `/api/lessons?teacherId=1&from=2026-12-07&to=2026-12-11`, `/api/grades?studentId=1`.
Фильтры каждой сущности определены в её функции `search...` внутри `data/`. Общие параметры: `id`, `sortBy`, `order`, `limit`; текстовый поиск `q` поддерживается соответствующими модулями.
Сохранены адреса `/homework`, `/student`, `/teacher`; остальные сущности также доступны по единственному числу (`/class`, `/subject`, `/topic`, `/lesson`, `/grade`, `/material`, `/user`) и `/attendance`. Страницы открываются по `/html/*.html`, главная ученика — `/`.

## 🎯 Основные экраны

| Роль | Разделы макета |
| --- | --- |
| **Ученик** | Главная, расписание, дневник, домашние задания, оценки, предметы и темы, учебные материалы, подготовка к ЦТ/ЦЭ, тренировка, квиз и стрик |
| **Учитель** | Главная, расписание, журнал классов, страница класса, журнал урока, создание и редактирование ДЗ, проверка работ, материалы, аналитика |
| **Общие страницы** | Вход, регистрация, каталог экранов, описание подключения данных, пустое состояние и ошибка |

### Страницы для знакомства

После запуска приложения:

| Страница | Ссылка |
| --- | --- |
| Главная ученика | [localhost:3000](http://localhost:3000/) |
| Главная учителя | [teacher.html](http://localhost:3000/html/teacher.html) |
| Вход | [login.html](http://localhost:3000/html/login.html) |
| Каталог всех экранов | [pages.html](http://localhost:3000/html/pages.html) |
| Подключение данных | [integration.html](http://localhost:3000/html/integration.html) |

Кабинеты открываются по прямым ссылкам. Для просмотра используйте выбор ученика или учителя над списком и кнопку «Применить». Выбор сохраняется в ссылках при переходе между подключёнными страницами. Это режим просмотра без авторизации; права доступа ещё не проверяются. `studentId` и `teacherId` в URL относятся к сущностям учеников и учителей, а не к `users`. Заметки на странице подключения данных относятся к первоначальному макету; актуальный контракт API приведён выше.

## 🚀 Инструкция по запуску

### Требования

- **Node.js 24.x** — версия указана в `.nvmrc` и `package.json`.
- **npm** — устанавливается вместе с Node.js.
- **Docker** — для запуска в контейнере, по желанию.

### Локальный запуск

```sh
git clone https://github.com/makmatvey/node-express-project.git
cd node-express-project
npm ci
npm start
```

Если проект уже открыт в локальной папке, содержащей `source/`, сначала выполните `cd source`. Все команды npm и Docker выполняются из каталога с `package.json`.

**Приложение:** [http://localhost:3000](http://localhost:3000).

## 🧪 Проверка приложения

```sh
npm test
```

Тесты проверяют `/health`, страницы, CSS, SVG, клиентский JavaScript и JSON-ответ `404`. Отдельный API-тест проверяет все 11 сущностей: CRUD, фильтрацию, ошибочные запросы и сохранение после перезапуска. Изменяющие запросы выполняются во временной копии данных и не затрагивают рабочие JSON-файлы. После проверки серверы завершаются.

Для проверки уже работающего приложения задайте `SMOKE_BASE_URL` — в этом режиме тест не запускает свой сервер:

```powershell
$env:SMOKE_BASE_URL = "http://localhost:3000"
npm run test:smoke
```

## 🐳 Docker

```sh
docker build --pull -t parra .
docker run --rm --init -p 3000:3000 parra
```

После запуска откройте [http://localhost:3000](http://localhost:3000).

- **Базовый образ:** `node:24-alpine`.
- **Зависимости:** устанавливаются через `npm ci --omit=dev`.
- **Пользователь:** приложение работает от `node`.
- **Healthcheck:** проверяет HTTP-ответ `/health`.
- **Контекст сборки:** `.dockerignore` исключает Git, локальные зависимости, тесты, логи и файлы `.env`.

## ⚙️ CI/CD

Workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) запускается при push и pull request в `master` / `main`, а также вручную через **Actions → CI/CD → Run workflow**.

1. Устанавливает зависимости и запускает HTTP-тест на Node.js 24.
2. Собирает Docker-образ с кешем BuildKit.
3. Проверяет HTTP-ответы контейнера, пользователя `node` и состояние Docker healthcheck.
4. После успешного push в основную ветку публикует проверенный образ в GHCR с тегами `latest` и полным SHA коммита.

Адрес публикации: `ghcr.io/makmatvey/node-express-project:latest`.

Для публикации используется встроенный `GITHUB_TOKEN` с правом `packages: write`; репозиторий должен разрешать создание пакетов. Pull request и ручной запуск образ не публикуют. Автоматический деплой на сервер пока не настроен.
