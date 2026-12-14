export function createTask({ title, category, dueDate }) {
  return {
    id: crypto.randomUUID(),
    title: title.trim(),
    category,
    dueDate,
    completed: false,
    createdAt: new Date().toISOString(),
  }
}

export function getVisibleTasks(tasks, filter, query) {
  const normalizedQuery = query.trim().toLocaleLowerCase('ru')
  const today = new Date()
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  return tasks.filter((task) => {
    const matchesFilter = filter === 'all'
      || (filter === 'active' && !task.completed)
      || (filter === 'done' && task.completed)
      || (filter === 'today' && task.dueDate === todayKey)
    const matchesQuery = task.title.toLocaleLowerCase('ru').includes(normalizedQuery)
    return matchesFilter && matchesQuery
  })
}

export function getProgress(tasks) {
  if (tasks.length === 0) return 0
  return Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100)
}

