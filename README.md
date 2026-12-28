# resume-site

Сайт-резюме на чистом HTML/CSS/JS. Весь контент — в `content.yaml`, рендер и вкладки на JS в рантайме (без сборщика). GitHub Pages отдаёт корень репо (workflow `deploy.yml`, build_type=workflow).

## content.yaml

- Ключи верхнего уровня = вкладки; зарезервирован `profile` (шапка: name/title/summary + контакты).
- Значения: строки, списки (`- `), вложенные карты; отступы 2 пробела.
- Ссылка: карта `text` + `url` (+ опционально `description`).
- Комментарии — только целые строки с `#`.
- Вкладка: поле `title` → заголовок панели и подпись кнопки; список с ключом `skills` → чипы; карты в списке → карточки (первое строковое поле → заголовок, `period` → период).

## dev / deploy

- просмотр: `python3 -m http.server` в корне (file:// не работает: fetch требует http)
- деплой: merge в `master` → workflow публикует корень; content.yaml грузится с `cache: no-store`