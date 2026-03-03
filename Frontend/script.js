// 1) "Estado" do app: onde guardamos as tarefas na memória
let tasks = []; // cada tarefa = { id, title, done }

// 2) Elementos do DOM que vamos usar
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const filters = document.querySelectorAll('.filter');
const themeToggle = document.getElementById('theme-toggle');

// 3) Carregar dados salvos ao iniciar
init();

function init() {
  loadFromStorage();
  render();
  setupEvents();
  restoreTheme();
}

// 4) Eventos principais (adicionar tarefa, filtros, tema)
function setupEvents() {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    addTask(title);
    input.value = '';
    input.focus();
  });

  // Filtros
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelector('.filter.active')?.classList.remove('active');
      btn.classList.add('active');
      render(); // re-renderiza conforme filtro
    });
  });

  // Tema claro/escuro
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
    saveTheme();
  });
}

// 5) CRUD de tarefas
function addTask(title) {
  const newTask = {
    id: Date.now(),      // número único baseado no tempo atual
    title,
    done: false
  };
  tasks.push(newTask);
  saveToStorage();
  render();
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  saveToStorage();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveToStorage();
  render();
}

// 6) Renderizar a lista na tela
function render() {
  list.innerHTML = '';

  const currentFilter = document.querySelector('.filter.active')?.dataset.filter || 'all';
  const filtered = tasks.filter(t => {
    if (currentFilter === 'pending') return !t.done;
    if (currentFilter === 'done') return t.done;
    return true; // 'all'
  });

  if (filtered.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Nenhuma tarefa aqui.';
    li.style.color = 'var(--muted)';
    li.style.listStyle = 'none';
    list.appendChild(li);
    return;
  }

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = `task${task.done ? ' done' : ''}`;

    // Botão de marcar/desmarcar (check)
    const toggle = document.createElement('button');
    toggle.className = 'toggle';
    toggle.title = task.done ? 'Marcar como pendente' : 'Marcar como concluída';
    toggle.addEventListener('click', () => toggleTask(task.id));

    // Título
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = task.title;

    // Ações (excluir)
    const actions = document.createElement('div');
    actions.className = 'actions';

    const del = document.createElement('button');
    del.className = 'delete';
    del.textContent = 'Excluir';
    del.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(del);

    // Monta a linha
    li.appendChild(toggle);
    li.appendChild(title);
    li.appendChild(actions);

    list.appendChild(li);
  });
}

// 7) Persistência: salvar e carregar do localStorage
function saveToStorage() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadFromStorage() {
  const raw = localStorage.getItem('tasks');
  tasks = raw ? JSON.parse(raw) : [];
}

// 8) Tema salvo
function saveTheme() {
  const theme = document.body.classList.contains('light') ? 'light' : 'dark';
  localStorage.setItem('theme', theme);
}

function restoreTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'light') document.body.classList.add('light');
}