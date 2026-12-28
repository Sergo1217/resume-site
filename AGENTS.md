# AGENTS.md

Инструкция для агентов, работающих над этим репозиторием.

## Что это

Личный сайт-резюме: GitHub Pages `https://sergo1217.github.io/resume-site/`, репозиторий `Sergo1217/resume-site`. Чистый HTML/CSS/JS **без сборщика** (React/Vite-версия abandoned: base-path `/` ломал assets на Pages-subpath). Не возвращать npm-зависимости и build-шаги.

## Состав

- `index.html` — скелет (шапка, вкладки, панели, футер). Весь контент рендерится в рантайме из `content.yaml`.
- `content.yaml` — контент и вкладки: ключи верхнего уровня = вкладки; зарезервирован `profile` (шапка: name/title/summary + контакты). Ссылки — map `text` + `url` (+ опц. `description`). Отступы 2 пробела; комментарии только целыми строками `#`.
- `app.js` — мини-парсер YAML (подмножество: карты/списки/строки) + рендер + вкладки (hash deep-link, `aria-selected`, click без перезагрузки). Ошибка загрузки контента → баннер `.err`, не тихая пустая страница.
- `styles.css` — светлая/тёмная темы через `prefers-color-scheme`; цвета только через CSS-переменные.
- `.github/workflows/deploy.yml` — публикует корень репо на push в `master` (Pages `build_type=workflow`).

## Правила работы

- Никаких прямых push в `master`: feature-ветка → PR → ревью и merge делает пользователь.
- GitHub только через аутентифицированный `gh` (аккаунт `Sergo1217`).
- Не трогать файлы вне папки проекта.

## Деплой и кэш

- Pages кэширует файлы ~10 мин. После изменения `app.js`/`styles.css` поднять `?v=N` в `index.html`. `content.yaml` грузится с `cache: no-store`.
- «Кнопки не работают» в браузере чаще всего = кэш, не код: hard refresh (Ctrl+Shift+R) прежде чем чинить код.

## Проверка

- `python3 -m http.server` в корне репо (file:// не работает: fetch требует http), затем headless browser: переключение вкладок, hash, год в футере, отсутствие `.err`.
- Локальный git: ветки от `master`, force-push только с `--force-with-lease`.

## грабли

- `NodeList.some` не существует — `Array.from(...)` (падало TypeError, роняя инициализацию).
- Legacy React-файлы (`src/`, `vite.config.js`, `package.json`) — мертвый груз прошлой итерации; не опираться на них.