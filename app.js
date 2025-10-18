// Ключ для localStorage
const STORAGE_KEY = 'todo.tasks';

// Состояние в памяти
let tasks = [];

// Элементы
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const counter = document.getElementById('counter');
const clearCompletedBtn = document.getElementById('clear-completed');
const itemTemplate = document.getElementById('task-item-template');

// Инициализация
init();

function init() {
  tasks = readFromStorage();
  render();
  form.addEventListener('submit', onAdd);
  list.addEventListener('click', onListClick); // делегирование
  clearCompletedBtn.addEventListener('click', clearCompleted);
}

function onAdd(e) {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  addTask(title);
  input.value = '';
}

function onListClick(e) {
  // переключение чекбокса
  if (e.target.matches('input[type="checkbox"]')) {
    const li = e.target.closest('li.task');
    const id = li?.dataset.id;
    if (id) toggleTask(id);
    return;
  }
  // удаление
  if (e.target.closest('.task__delete')) {
    const li = e.target.closest('li.task');
    const id = li?.dataset.id;
    if (id) deleteTask(id);
  }
}

// CRUD
function addTask(title) {
  const task = {
    id: crypto.randomUUID?.() || String(Date.now() + Math.random()),
    title,
    completed: false,
    createdAt: Date.now()
  };
  tasks.unshift(task);
  persistAndRender();
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  persistAndRender();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  persistAndRender();
}

function clearCompleted() {
  const before = tasks.length;
  tasks = tasks.filter(t => !t.completed);
  if (tasks.length !== before) persistAndRender();
}

// Рендер/хранилище
function persistAndRender() {
  saveToStorage(tasks);
  render();
}

function render() {
  list.innerHTML = '';
  if (tasks.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'task';
    empty.textContent = 'Пока пусто. Добавь первую задачу ↑';
    list.appendChild(empty);
  } else {
    const frag = document.createDocumentFragment();
    for (const task of tasks) {
      const li = renderItem(task);
      frag.appendChild(li);
    }
    list.appendChild(frag);
  }
  const remaining = tasks.filter(t => !t.completed).length;
  counter.textContent = `${remaining} невыполненных`;
}

function renderItem(task) {
  const clone = itemTemplate.content.firstElementChild.cloneNode(true);
  clone.dataset.id = task.id;
  const checkbox = clone.querySelector('input[type="checkbox"]');
  const titleEl = clone.querySelector('.task__title');

  checkbox.checked = task.completed;
  titleEl.textContent = task.title;
  if (task.completed) clone.classList.add('task--done');

  // Визуальный синк класса при клике по чекбоксу (без полного перерендеринга)
  checkbox.addEventListener('change', () => {
    clone.classList.toggle('task--done', checkbox.checked);
  });

  return clone;
}

// Storage helpers
function readFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function saveToStorage(value) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}
