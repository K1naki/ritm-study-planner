import { loadTasks, saveTasks } from './storage.js'
import { createTask, getProgress, getVisibleTasks } from './tasks.js'
import { renderApp } from './ui.js'

const form = document.querySelector('#task-form')
const titleInput = document.querySelector('#task-title')
const state = { tasks: loadTasks(), filter: 'all', query: '' }

function updateView() {
  const visibleTasks = getVisibleTasks(state.tasks, state.filter, state.query)
  renderApp({
    tasks: state.tasks,
    visibleTasks,
    progress: getProgress(state.tasks),
    filter: state.filter,
    query: state.query,
  })
}

function commitTasks() {
  saveTasks(state.tasks)
  updateView()
}

function openForm() {
  form.hidden = false
  titleInput.focus()
}

function closeForm() {
  form.reset()
  form.hidden = true
}

document.querySelector('#open-task-form').addEventListener('click', openForm)
document.querySelector('#empty-add').addEventListener('click', openForm)
document.querySelector('#cancel-task-form').addEventListener('click', closeForm)

document.querySelector('#task-date').min = new Date().toLocaleDateString('en-CA')
form.addEventListener('submit', (event) => {
  event.preventDefault()
  const formData = new FormData(form)
  const title = String(formData.get('title') ?? '').trim()
  if (!title) return

  state.tasks.unshift(createTask({
    title,
    category: String(formData.get('category')),
    dueDate: String(formData.get('dueDate')),
  }))
  state.filter = 'all'
  state.query = ''
  document.querySelector('#task-search').value = ''
  closeForm()
  commitTasks()
})

document.querySelector('.filters').addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]')
  if (!button) return
  state.filter = button.dataset.filter
  updateView()
})

document.querySelectorAll('[data-filter-link]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault()
    state.filter = link.dataset.filterLink
    state.query = ''
    document.querySelector('#task-search').value = ''
    updateView()
  })
})

document.querySelector('#task-search').addEventListener('input', (event) => {
  state.query = event.target.value
  updateView()
})

document.querySelector('#task-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-action="delete"]')
  if (!button) return
  const row = button.closest('[data-task-id]')
  state.tasks = state.tasks.filter((task) => task.id !== row.dataset.taskId)
  commitTasks()
})

document.querySelector('#task-list').addEventListener('change', (event) => {
  if (!event.target.matches('[data-action="toggle"]')) return
  const row = event.target.closest('[data-task-id]')
  const task = state.tasks.find((item) => item.id === row.dataset.taskId)
  if (task) task.completed = event.target.checked
  commitTasks()
})

document.querySelector('#clear-done').addEventListener('click', () => {
  state.tasks = state.tasks.filter((task) => !task.completed)
  commitTasks()
})

document.querySelector('#today-label').textContent = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'short', day: 'numeric', month: 'long',
}).format(new Date())

updateView()

