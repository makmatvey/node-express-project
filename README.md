# PARRA — учебная платформа для учеников и учителей

![Node.js](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-CommonJS-F7DF1E?logo=javascript&logoColor=F7DF1E)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)
[![CI/CD](https://github.com/makmatvey/node-express-project/actions/workflows/ci.yml/badge.svg)](https://github.com/makmatvey/node-express-project/actions/workflows/ci.yml)

**PARRA — твой учебный день в одном месте.** Расписание, домашние задания, оценки, учебные материалы и подготовка к ЦТ/ЦЭ в едином интерфейсе с кабинетами ученика и учителя.

Учебный проект на Node.js и Express: статические HTML/CSS-макеты, модули работы с JSON-данными, HTTP-тестирование и сборка Docker-образа через GitHub Actions.

> 🚧 **В разработке.** Сейчас сервер раздаёт страницы и предоставляет `/health`. Модули данных подготовлены, но ещё не подключены к HTTP-маршрутам и интерфейсу. Формы, авторизация, квизы и аналитика представлены демонстрационными макетами.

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
├── routes/                  # Каталог для будущих маршрутов
├── test/
│   └── smoke.test.js        # Проверка HTTP-ответов приложения
├── utils/                   # Вспомогательные функции
├── .nvmrc                   # Версия Node.js
├── Dockerfile
├── package.json
└── server.js                # Точка входа Express
```

В каждой папке сущности внутри `data/` находятся JavaScript-модуль и JSON-файл. Отдельная СУБД для текущего проекта не требуется. Сервер пока не импортирует эти модули, поэтому данные на страницах остаются статическими.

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

Кабинеты открываются по прямым ссылкам. Демо-аккаунты для входа пока не предусмотрены: авторизация и переключение роли через форму ещё не реализованы. Заметки на странице подключения данных относятся к первоначальному макету; актуальная структура файлов приведена выше.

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

Тест сам запускает сервер на свободном порту, ждёт готовности и проверяет `/health`, главную страницу, страницу входа, CSS, SVG и JSON-ответ `404`. После проверки процесс сервера завершается.

Для проверки уже работающего приложения задайте `SMOKE_BASE_URL` — в этом режиме тест не запускает свой сервер:

```powershell
$env:SMOKE_BASE_URL = "http://localhost:3000"
npm test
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
