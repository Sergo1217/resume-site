const PROFILE = {
  name: '[Имя Фамилия]',
  title: '[Должность, напр. Backend-разработчик]',
  location: '[Город]',
  email: '[email@example.com]',
  github: 'https://github.com/[username]',
  summary:
    '[Краткое описание: несколько предложений о специализации, опыте и текущем фокусе. Заполнить позже.]',
}

const EXPERIENCE = [
  {
    company: '[Компания 1]',
    role: '[Должность]',
    period: '[2022 — н.в.]',
    bullets: [
      '[Чем занимались и какой результат — 2–3 пункта.]',
      '[Технологии и масштаб.]',
    ],
  },
  {
    company: '[Компания 2]',
    role: '[Должность]',
    period: '[2019 — 2022]',
    bullets: [
      '[Чем занимались и какой результат — 2–3 пункта.]',
    ],
  },
]

const PROJECTS = [
  {
    name: '[Проект 1]',
    url: 'https://github.com/[username]/[repo]',
    description: '[Что делает проект, один-два предложения.]',
  },
  {
    name: '[Проект 2]',
    url: 'https://github.com/[username]/[repo]',
    description: '[Что делает проект, один-два предложения.]',
  },
]

const SKILLS = ['[Навык 1]', '[Навык 2]', '[Навык 3]', '[Навык 4]']

export default function App() {
  return (
    <main className="page">
      <header className="header">
        <h1>{PROFILE.name}</h1>
        <p className="title">{PROFILE.title}</p>
        <p className="meta">
          {PROFILE.location} ·{' '}
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a> ·{' '}
          <a href={PROFILE.github}>GitHub</a>
        </p>
        <p className="summary">{PROFILE.summary}</p>
      </header>

      <section>
        <h2>Опыт работы</h2>
        {EXPERIENCE.map((job) => (
          <article className="job" key={job.company}>
            <h3>
              {job.role} — {job.company}
            </h3>
            <p className="period">{job.period}</p>
            <ul>
              {job.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section>
        <h2>Проекты</h2>
        <ul className="projects">
          {PROJECTS.map((p) => (
            <li key={p.url}>
              <a href={p.url}>{p.name}</a>
              <p>{p.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Навыки</h2>
        <ul className="skills">
          {SKILLS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <footer className="footer">
        <p>
          Плейсхолдеры в [скобках] — заполнить перед публикацией. Сайт собран
          на Vite + React и деплоится через GitHub Actions.
        </p>
      </footer>
    </main>
  )
}