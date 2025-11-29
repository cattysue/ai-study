// 전역 변수
let todos = [];
let currentView = 'list';
let currentDate = new Date();
let editingTodoId = null;

// DOM 요소
const todoInput = document.getElementById('todoInput');
const todoDate = document.getElementById('todoDate');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const listViewBtn = document.getElementById('listViewBtn');
const calendarViewBtn = document.getElementById('calendarViewBtn');
const listView = document.getElementById('listView');
const calendarView = document.getElementById('calendarView');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const currentMonthEl = document.getElementById('currentMonth');
const calendarDates = document.getElementById('calendarDates');
const editModal = document.getElementById('editModal');
const editTodoInput = document.getElementById('editTodoInput');
const editTodoDate = document.getElementById('editTodoDate');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

// 초기화
function init() {
    loadTodos();
    setDefaultDate();
    renderTodos();
    renderCalendar();
    attachEventListeners();
}

// 로컬스토리지에서 할 일 불러오기
function loadTodos() {
    const storedTodos = localStorage.getItem('todos');
    if (storedTodos) {
        todos = JSON.parse(storedTodos);
    }
}

// 로컬스토리지에 할 일 저장
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 기본 날짜 설정 (오늘)
function setDefaultDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    todoDate.value = `${year}-${month}-${day}`;
}

// 이벤트 리스너 연결
function attachEventListeners() {
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
    
    listViewBtn.addEventListener('click', () => switchView('list'));
    calendarViewBtn.addEventListener('click', () => switchView('calendar'));
    
    prevMonthBtn.addEventListener('click', () => changeMonth(-1));
    nextMonthBtn.addEventListener('click', () => changeMonth(1));
    
    saveEditBtn.addEventListener('click', saveEdit);
    cancelEditBtn.addEventListener('click', closeEditModal);
    
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
    });
}

// 할 일 추가
function addTodo() {
    const text = todoInput.value.trim();
    const date = todoDate.value;
    
    if (!text) {
        alert('할 일을 입력해주세요!');
        return;
    }
    
    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }
    
    const todo = {
        id: Date.now(),
        text: text,
        date: date
    };
    
    todos.push(todo);
    saveTodos();
    
    todoInput.value = '';
    setDefaultDate();
    
    renderTodos();
    renderCalendar();
}

// 할 일 삭제
function deleteTodo(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
        renderCalendar();
    }
}

// 할 일 수정 모달 열기
function openEditModal(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    editingTodoId = id;
    editTodoInput.value = todo.text;
    editTodoDate.value = todo.date;
    editModal.classList.add('active');
}

// 할 일 수정 저장
function saveEdit() {
    const text = editTodoInput.value.trim();
    const date = editTodoDate.value;
    
    if (!text) {
        alert('할 일을 입력해주세요!');
        return;
    }
    
    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }
    
    const todo = todos.find(t => t.id === editingTodoId);
    if (todo) {
        todo.text = text;
        todo.date = date;
        saveTodos();
        renderTodos();
        renderCalendar();
        closeEditModal();
    }
}

// 수정 모달 닫기
function closeEditModal() {
    editModal.classList.remove('active');
    editingTodoId = null;
    editTodoInput.value = '';
    editTodoDate.value = '';
}

// 뷰 전환
function switchView(view) {
    currentView = view;
    
    if (view === 'list') {
        listViewBtn.classList.add('active');
        calendarViewBtn.classList.remove('active');
        listView.classList.add('active');
        calendarView.classList.remove('active');
    } else {
        calendarViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
        calendarView.classList.add('active');
        listView.classList.remove('active');
        renderCalendar();
    }
}

// 할 일 리스트 렌더링
function renderTodos() {
    // 날짜순으로 정렬
    const sortedTodos = [...todos].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    if (sortedTodos.length === 0) {
        todoList.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">할 일이 없습니다. 새로운 할 일을 추가해보세요!</p>';
        return;
    }
    
    todoList.innerHTML = sortedTodos.map(todo => `
        <div class="todo-item">
            <div class="todo-content">
                <div class="todo-text">${escapeHtml(todo.text)}</div>
                <div class="todo-date">📅 ${formatDate(todo.date)}</div>
            </div>
            <div class="todo-actions">
                <button class="edit-btn" onclick="openEditModal(${todo.id})">수정</button>
                <button class="delete-btn" onclick="deleteTodo(${todo.id})">삭제</button>
            </div>
        </div>
    `).join('');
}

// 달력 렌더링
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    currentMonthEl.textContent = `${year}년 ${month + 1}월`;
    
    // 이번 달의 첫 날과 마지막 날
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // 이전 달의 마지막 날
    const prevLastDay = new Date(year, month, 0);
    
    // 시작 요일 (0: 일요일)
    const firstDayOfWeek = firstDay.getDay();
    
    // 이번 달의 일 수
    const daysInMonth = lastDay.getDate();
    
    // 달력 셀 생성
    let calendarHTML = '';
    
    // 이전 달의 날짜들
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
        const day = prevLastDay.getDate() - i;
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        calendarHTML += createDateCell(day, dateStr, true);
    }
    
    // 이번 달의 날짜들
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = today.getFullYear() === year && 
                       today.getMonth() === month && 
                       today.getDate() === day;
        calendarHTML += createDateCell(day, dateStr, false, isToday);
    }
    
    // 다음 달의 날짜들로 채우기
    const totalCells = calendarHTML.split('calendar-date').length - 1;
    const remainingCells = 42 - totalCells; // 6주 표시
    for (let day = 1; day <= remainingCells; day++) {
        const dateStr = `${year}-${String(month + 2).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        calendarHTML += createDateCell(day, dateStr, true);
    }
    
    calendarDates.innerHTML = calendarHTML;
}

// 날짜 셀 생성
function createDateCell(day, dateStr, isOtherMonth, isToday = false) {
    const dayTodos = todos.filter(todo => todo.date === dateStr);
    const todayClass = isToday ? 'today' : '';
    const otherMonthClass = isOtherMonth ? 'other-month' : '';
    
    const todosHTML = dayTodos.length > 0 
        ? dayTodos.map(todo => `
            <div class="date-todo-item">${escapeHtml(todo.text)}</div>
        `).join('')
        : '';
    
    return `
        <div class="calendar-date ${todayClass} ${otherMonthClass}">
            <div class="date-number">${day}</div>
            <div class="date-todos">
                ${todosHTML}
            </div>
        </div>
    `;
}

// 월 변경
function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

// 날짜 포맷팅
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate() + 1; // Date 객체는 UTC로 파싱되므로 +1
    
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const weekday = weekdays[date.getDay()];
    
    return `${year}년 ${month}월 ${day}일 (${weekday})`;
}

// HTML 이스케이프
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', init);

