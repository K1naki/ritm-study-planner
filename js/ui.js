const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })

function formatDueDate(value) {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  return dateFormatter.format(date)
}

function createTaskRow(task) {
  const row = document.createElement('article')
  row.className = `task-row${task.completed ? ' completed' : ''}`
  row.dataset.taskId = task.id

  const checkbox = document.createElement('input')
  checkbox.className = 'task-check'
  checkbox.type = 'checkbox'
  checkbox.checked = task.completed
  checkbox.setAttribute('aria-label', `Отметить «${task.title}» ${task.completed ? 'незавершённой' : 'выполненной'}`)
  checkbox.dataset.action = 'toggle'

  const copy = document.createElement('div')
  copy.className = 'task-copy'
  const title = document.createElement('span')
  title.className = 'task-title'
  title.textContent = task.title
  const meta = document.createElement('div')
  meta.className = 'task-meta'
  const category = document.createElement('span')
  category.className = 'category-chip'
  category.textContent = task.category
  meta.append(category)
  if (task.dueDate) {
    const dueDate = document.createElement('span')
    dueDate.className = 'due-date'
    dueDate.textContent = formatDueDate(task.dueDate)
    const endOfDay = new Date(`${task.dueDate}T23:59:59`)
    if (!task.completed && endOfDay < new Date()) dueDate.classList.add('overdue')
    meta.append(dueDate)
  }
  copy.append(title, meta)

  const actions = document.createElement('div')
  actions.className = 'row-actions'
  if (!task.completed) {
    const dot = document.createElement('span')
    dot.className = 'priority-dot'
    dot.setAttribute('aria-label', 'В процессе')
    actions.append(dot)
  }

  const remove = document.createElement('button')
  remove.className = 'delete-button'
  remove.type = 'button'
  remove.textContent = '×'
  remove.setAttribute('aria-label', `Удалить «${task.title}»`)
  remove.dataset.action = 'delete'
  row.append(checkbox, copy, actions, remove)
  return row
}

export function renderApp({ tasks, visibleTasks, progress, filter, query }) {
  const list = document.querySelector('#task-list')
  list.replaceChildren(...visibleTasks.map(createTaskRow))

  const emptyState = document.querySelector('#empty-state')
  const isEmpty = visibleTasks.length === 0
  emptyState.hidden = !isEmpty
  if (isEmpty) {
    const hasTasks = tasks.length > 0
    document.querySelector('#empty-title').textContent = query
      ? 'Ничего не нашлось'
      : hasTasks ? 'В этом разделе пока пусто' : 'Здесь пока тихо'
    document.querySelector('#empty-description').textContent = query
      ? 'Попробуй изменить запрос или очистить поиск.'
      : hasTasks ? 'Выбери другой фильтр или добавь новую задачу.' : 'Добавь первую задачу — и план начнёт складываться.'
    document.querySelector('#empty-add').hidden = hasTasks || filter !== 'all'
  }

  const completedCount = tasks.filter((task) => task.completed).length
  const remainingCount = tasks.length - completedCount
  document.querySelector('#task-total').textContent = String(tasks.length)
  document.querySelector('#remaining-count').textContent = `${remainingCount} ${getTaskWord(remainingCount)} осталось`
  document.querySelector('#progress-count').textContent = `${progress}%`
  document.querySelector('#progress-fill').style.width = `${progress}%`
  document.querySelector('#progress-message').textContent = progress === 100
    ? 'Отличная работа, всё готово!'
    : progress > 0 ? 'Хороший темп, продолжай в своём ритме' : 'Начни с одного небольшого шага'
  document.querySelector('#clear-done').hidden = completedCount === 0

  document.querySelectorAll('[data-filter]').forEach((button) => {
    const selected = button.dataset.filter === filter
    button.classList.toggle('selected', selected)
    button.setAttribute('aria-pressed', String(selected))
  })
  document.querySelectorAll('[data-filter-link]').forEach((link) => {
    link.classList.toggle('active', link.dataset.filterLink === filter)
  })
}

function getTaskWord(count) {
  const lastTwo = count % 100
  if (lastTwo >= 11 && lastTwo <= 14) return 'задач'
  if (count % 10 === 1) return 'задача'
  if (count % 10 >= 2 && count % 10 <= 4) return 'задачи'
  return 'задач'
}

