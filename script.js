// ============================================
// Todo List 앱 - script.js
//
// 구조:
//   1. 상태 관리 (todos 배열, currentFilter)
//   2. localStorage 관련 함수
//   3. 테마(다크/라이트) 관련 함수
//   4. 필터 관련 함수
//   5. Todo CRUD 함수
//   6. Todo 수정 함수
//   7. 화면 렌더링 함수
//   8. 에러 메시지 함수
//   9. 이벤트 리스너 설정 함수
//  10. 앱 초기화
// ============================================


// ============================================
// 1. 상태 관리
//    todos: 전체 Todo 배열, 각 객체: { id, text, completed }
//    currentFilter: 현재 선택된 필터 ("all" | "active" | "completed")
// ============================================
let todos = [];
let currentFilter = "all"; // 기본값: 전체 보기


// ============================================
// 2. localStorage 관련 함수
// ============================================

/**
 * localStorage에서 todos 배열을 불러옵니다.
 * 저장된 데이터가 없으면 빈 배열을 반환합니다.
 * @returns {Array} todos 배열
 */
function loadTodos() {
  const saved = localStorage.getItem("todos");
  // JSON.parse로 문자열을 배열로 변환, 없으면 빈 배열 반환
  return saved ? JSON.parse(saved) : [];
}

/**
 * 현재 todos 배열을 localStorage에 저장합니다.
 * 배열을 JSON 문자열로 변환하여 저장합니다.
 */
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}


// ============================================
// 3. 테마(다크/라이트) 관련 함수
// ============================================

/**
 * localStorage에서 저장된 테마를 불러와 적용합니다.
 * 저장된 테마가 없으면 라이트 모드를 기본값으로 사용합니다.
 */
function loadTheme() {
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    // <html> 태그에 dark 클래스 추가 → Tailwind 다크 모드 활성화
    document.documentElement.classList.add("dark");
    updateToggleUI(true);
  } else {
    document.documentElement.classList.remove("dark");
    updateToggleUI(false);
  }
}

/**
 * 다크/라이트 모드를 전환합니다.
 * 현재 테마를 반전시키고 localStorage에 저장합니다.
 */
function toggleTheme() {
  const isDark = document.documentElement.classList.contains("dark");

  if (isDark) {
    // 다크 → 라이트 전환
    document.documentElement.classList.remove("dark");
    updateToggleUI(false);
    localStorage.setItem("theme", "light");
  } else {
    // 라이트 → 다크 전환
    document.documentElement.classList.add("dark");
    updateToggleUI(true);
    localStorage.setItem("theme", "dark");
  }
}

/**
 * 토글 스위치의 시각적 상태를 업데이트합니다.
 * @param {boolean} isDark - 다크 모드 여부
 */
function updateToggleUI(isDark) {
  const thumb = document.getElementById("toggle-thumb");
  const toggleBtn = document.getElementById("theme-toggle");

  if (isDark) {
    // 원을 오른쪽으로 이동 (다크 모드 = ON)
    thumb.classList.remove("translate-x-0");
    thumb.classList.add("translate-x-6");
    toggleBtn.setAttribute("aria-checked", "true");
  } else {
    // 원을 왼쪽으로 이동 (라이트 모드 = OFF)
    thumb.classList.remove("translate-x-6");
    thumb.classList.add("translate-x-0");
    toggleBtn.setAttribute("aria-checked", "false");
  }
}


// ============================================
// 4. 필터 관련 함수
// ============================================

/**
 * 현재 필터를 변경하고 화면을 갱신합니다.
 * @param {string} filter - "all" | "active" | "completed"
 */
function setFilter(filter) {
  currentFilter = filter;

  // 필터 탭 버튼 활성화 스타일 업데이트
  updateFilterUI();

  // 필터에 맞게 화면 갱신
  renderTodo();
}

/**
 * 필터 탭 버튼의 활성화 스타일을 업데이트합니다.
 * 현재 선택된 필터 버튼에 활성화 클래스를 적용합니다.
 */
function updateFilterUI() {
  // 모든 필터 버튼 가져오기
  const filterBtns = document.querySelectorAll(".filter-btn");

  filterBtns.forEach(function (btn) {
    const btnFilter = btn.dataset.filter; // 버튼의 data-filter 속성값

    if (btnFilter === currentFilter) {
      // 활성화 스타일: 인디고 배경 + 흰 텍스트
      btn.classList.add("bg-indigo-600", "text-white", "dark:bg-indigo-500");
      btn.classList.remove("text-gray-500", "dark:text-gray-400", "hover:text-indigo-600", "dark:hover:text-indigo-400");
    } else {
      // 비활성화 스타일: 투명 배경 + 회색 텍스트
      btn.classList.remove("bg-indigo-600", "text-white", "dark:bg-indigo-500");
      btn.classList.add("text-gray-500", "dark:text-gray-400", "hover:text-indigo-600", "dark:hover:text-indigo-400");
    }
  });
}

/**
 * 현재 필터에 맞는 todos 배열을 반환합니다.
 * @returns {Array} 필터링된 todos 배열
 */
function getFilteredTodos() {
  if (currentFilter === "active") {
    // 미완료 항목만 반환
    return todos.filter(function (todo) {
      return !todo.completed;
    });
  } else if (currentFilter === "completed") {
    // 완료 항목만 반환
    return todos.filter(function (todo) {
      return todo.completed;
    });
  }
  // "all": 전체 반환
  return todos;
}


// ============================================
// 5. Todo CRUD 함수
// ============================================

/**
 * 새로운 Todo를 추가합니다.
 * - 빈 값 또는 공백만 입력한 경우 추가를 막습니다.
 * - 추가 후 입력창을 초기화합니다.
 */
function addTodo() {
  const input = document.getElementById("todo-input");
  const text = input.value.trim(); // 앞뒤 공백 제거

  // 빈 값 또는 공백만 입력한 경우 경고 표시 후 종료
  if (!text) {
    showError();
    return;
  }

  // 에러 메시지 숨기기
  hideError();

  // 새 todo 객체 생성
  const newTodo = {
    id: Date.now(),     // 고유 ID로 현재 타임스탬프 사용
    text: text,
    completed: false,
  };

  // todos 배열에 추가
  todos.push(newTodo);

  // localStorage에 저장
  saveTodos();

  // 화면 갱신
  renderTodo();

  // 입력창 초기화 및 포커스
  input.value = "";
  input.focus();
}

/**
 * 특정 Todo를 삭제합니다.
 * @param {number} id - 삭제할 todo의 고유 ID
 */
function deleteTodo(id) {
  // 해당 id를 제외한 나머지 todos만 남김
  todos = todos.filter(function (todo) {
    return todo.id !== id;
  });

  // localStorage에 저장
  saveTodos();

  // 화면 갱신
  renderTodo();
}

/**
 * 특정 Todo의 완료/미완료 상태를 토글합니다.
 * @param {number} id - 토글할 todo의 고유 ID
 */
function toggleTodo(id) {
  // 해당 id의 todo를 찾아 completed 상태를 반전
  todos = todos.map(function (todo) {
    if (todo.id === id) {
      return { ...todo, completed: !todo.completed };
    }
    return todo;
  });

  // localStorage에 저장
  saveTodos();

  // 화면 갱신
  renderTodo();
}


// ============================================
// 6. Todo 수정 함수
// ============================================

/**
 * 특정 Todo를 편집 모드로 전환합니다.
 * 텍스트 라벨을 인라인 input으로 교체합니다.
 * @param {number} id - 편집할 todo의 고유 ID
 */
function startEditTodo(id) {
  // 현재 편집 중인 다른 항목이 있으면 먼저 취소
  const existingInput = document.querySelector(".edit-input");
  if (existingInput) {
    // 기존 편집 중인 항목의 id를 가져와 취소
    const editingId = Number(existingInput.dataset.id);
    cancelEditTodo(editingId);
  }

  // 편집할 todo 찾기
  const todo = todos.find(function (t) {
    return t.id === id;
  });
  if (!todo) return;

  // 해당 li 요소 찾기
  const li = document.getElementById("todo-item-" + id);
  if (!li) return;

  // 기존 label 숨기기
  const label = li.querySelector("label");
  label.classList.add("hidden");

  // 삭제 버튼 숨기기
  const deleteBtn = li.querySelector(".delete-btn");
  deleteBtn.classList.add("hidden");

  // 편집용 input 생성
  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.value = todo.text;
  editInput.maxLength = 100;
  editInput.dataset.id = id; // 어떤 todo를 편집 중인지 기록
  editInput.className =
    "edit-input flex-1 border border-indigo-400 dark:border-indigo-500 rounded-lg px-3 py-1 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition";
  editInput.setAttribute("aria-label", "할 일 수정");

  // Enter 키: 수정 완료 / Escape 키: 수정 취소
  editInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      finishEditTodo(id, editInput.value);
    } else if (event.key === "Escape") {
      cancelEditTodo(id);
    }
  });

  // 포커스 아웃(blur): 수정 완료
  editInput.addEventListener("blur", function () {
    finishEditTodo(id, editInput.value);
  });

  // label 바로 뒤에 editInput 삽입
  label.insertAdjacentElement("afterend", editInput);

  // 편집 input에 포커스 및 텍스트 전체 선택
  editInput.focus();
  editInput.select();
}

/**
 * Todo 수정을 완료하고 저장합니다.
 * - 빈 값이면 수정을 취소합니다.
 * @param {number} id - 수정할 todo의 고유 ID
 * @param {string} newText - 새로운 텍스트
 */
function finishEditTodo(id, newText) {
  const trimmedText = newText.trim();

  // 빈 값이면 수정 취소 (원래 텍스트 유지)
  if (!trimmedText) {
    cancelEditTodo(id);
    return;
  }

  // todos 배열에서 해당 항목의 텍스트 업데이트
  todos = todos.map(function (todo) {
    if (todo.id === id) {
      return { ...todo, text: trimmedText };
    }
    return todo;
  });

  // localStorage에 저장
  saveTodos();

  // 화면 갱신
  renderTodo();
}

/**
 * Todo 수정을 취소하고 원래 상태로 되돌립니다.
 * @param {number} id - 취소할 todo의 고유 ID
 */
function cancelEditTodo(id) {
  const li = document.getElementById("todo-item-" + id);
  if (!li) return;

  // 편집 input 제거
  const editInput = li.querySelector(".edit-input");
  if (editInput) {
    editInput.remove();
  }

  // 기존 label 다시 표시
  const label = li.querySelector("label");
  if (label) {
    label.classList.remove("hidden");
  }

  // 삭제 버튼 다시 표시
  const deleteBtn = li.querySelector(".delete-btn");
  if (deleteBtn) {
    deleteBtn.classList.remove("hidden");
  }
}


// ============================================
// 7. 화면 렌더링 함수
// ============================================

/**
 * todos 배열을 기반으로 화면을 전체 갱신합니다.
 * - 현재 필터에 맞는 Todo 목록을 다시 그립니다.
 * - 빈 상태 메시지를 표시/숨깁니다.
 * - Todo 개수 및 남은 개수를 업데이트합니다.
 */
function renderTodo() {
  const todoList = document.getElementById("todo-list");
  const emptyMessage = document.getElementById("empty-message");
  const todoCount = document.getElementById("todo-count");
  const todoDoneCount = document.getElementById("todo-done-count");
  const remainingCount = document.getElementById("remaining-count");

  // 현재 필터에 맞는 todos 가져오기
  const filteredTodos = getFilteredTodos();

  // 기존 목록 초기화
  todoList.innerHTML = "";

  // 필터링된 Todo가 없으면 빈 상태 메시지 표시
  if (filteredTodos.length === 0) {
    emptyMessage.classList.remove("hidden");

    // 필터에 따라 빈 상태 메시지 내용 변경
    if (currentFilter === "active") {
      emptyMessage.textContent = "미완료 할 일이 없어요. 모두 완료했군요! 🎉";
    } else if (currentFilter === "completed") {
      emptyMessage.textContent = "완료된 할 일이 없어요.";
    } else {
      emptyMessage.textContent = "아직 할 일이 없어요. 새로운 할 일을 추가해 보세요! 🎉";
    }
  } else {
    emptyMessage.classList.add("hidden");

    // 각 todo 아이템을 화면에 추가
    filteredTodos.forEach(function (todo) {
      const listItem = createTodoItem(todo);
      todoList.appendChild(listItem);
    });
  }

  // 전체 todos 기준으로 개수 계산 (필터와 무관)
  const doneCount = todos.filter(function (todo) {
    return todo.completed;
  }).length;

  // 미완료(남은) todo 개수 계산
  const remaining = todos.length - doneCount;

  // 개수 텍스트 업데이트
  todoCount.textContent = "총 " + todos.length + "개";
  todoDoneCount.textContent = "완료 " + doneCount + "개";
  remainingCount.textContent = "남은 할 일 " + remaining + "개";
}

/**
 * 단일 Todo 아이템의 HTML 요소를 생성하여 반환합니다.
 * @param {Object} todo - todo 객체 { id, text, completed }
 * @returns {HTMLElement} li 요소
 */
function createTodoItem(todo) {
  // <li> 요소 생성 (id를 부여해 편집 시 쉽게 찾을 수 있도록)
  const li = document.createElement("li");
  li.id = "todo-item-" + todo.id;
  li.className =
    "flex items-center gap-3 px-6 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition group";

  // 완료 상태이면 배경색 변경 (다크 모드: gray-700, 라이트 모드: gray-50)
  if (todo.completed) {
    li.classList.add("bg-gray-50", "dark:bg-gray-700");
  }

  // 체크박스 (완료 토글)
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;
  checkbox.id = "todo-check-" + todo.id;
  checkbox.className =
    "w-4 h-4 rounded accent-indigo-600 cursor-pointer flex-shrink-0";
  checkbox.setAttribute("aria-label", todo.text + " 완료 여부");

  // 체크박스 변경 시 toggleTodo 호출
  checkbox.addEventListener("change", function () {
    toggleTodo(todo.id);
  });

  // Todo 텍스트 label
  const label = document.createElement("label");
  label.htmlFor = "todo-check-" + todo.id;
  label.className =
    "flex-1 text-sm cursor-pointer select-none break-all " +
    (todo.completed
      ? "line-through text-gray-400 dark:text-gray-500"  // 완료: 취소선 + 회색
      : "text-gray-700 dark:text-gray-200");              // 미완료: 일반 텍스트

  label.textContent = todo.text;

  // 수정 버튼 (연필 모양 SVG 아이콘 - ✕ 버튼과 통일감 있는 단색 스타일)
  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className =
    "opacity-0 group-hover:opacity-100 text-gray-300 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition leading-none flex-shrink-0 focus:opacity-100 focus:outline-none focus:text-indigo-500";
  editBtn.setAttribute("aria-label", todo.text + " 수정");
  editBtn.title = "수정";

  // 인라인 SVG 연필 아이콘 (단색, 14x14)
  editBtn.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>' +
    '<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>' +
    "</svg>";

  // 수정 버튼 클릭 시 편집 모드 진입
  editBtn.addEventListener("click", function () {
    startEditTodo(todo.id);
  });

  // 삭제 버튼
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className =
    "delete-btn opacity-0 group-hover:opacity-100 text-gray-300 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition text-lg leading-none flex-shrink-0 focus:opacity-100 focus:outline-none focus:text-red-500";
  deleteBtn.setAttribute("aria-label", todo.text + " 삭제");
  deleteBtn.title = "삭제";
  deleteBtn.textContent = "✕";

  // 삭제 버튼 클릭 시 deleteTodo 호출
  deleteBtn.addEventListener("click", function () {
    deleteTodo(todo.id);
  });

  // li에 요소 추가
  li.appendChild(checkbox);
  li.appendChild(label);
  li.appendChild(editBtn);
  li.appendChild(deleteBtn);

  return li;
}


// ============================================
// 8. 에러 메시지 표시/숨김 함수
// ============================================

/**
 * 에러 메시지를 표시하고 입력창에 빨간 테두리를 추가합니다.
 */
function showError() {
  const errorMessage = document.getElementById("error-message");
  errorMessage.classList.remove("hidden");

  // 입력창에 빨간 테두리 표시
  const input = document.getElementById("todo-input");
  input.classList.add("border-red-400", "ring-2", "ring-red-200");
  input.focus();
}

/**
 * 에러 메시지를 숨기고 입력창 테두리를 원래대로 되돌립니다.
 */
function hideError() {
  const errorMessage = document.getElementById("error-message");
  errorMessage.classList.add("hidden");

  // 입력창 빨간 테두리 제거
  const input = document.getElementById("todo-input");
  input.classList.remove("border-red-400", "ring-2", "ring-red-200");
}


// ============================================
// 9. 이벤트 리스너 설정 함수
// ============================================

/**
 * 모든 이벤트 리스너를 등록합니다.
 * - 폼 제출: 추가 버튼 클릭 또는 Enter 키
 * - 입력창 타이핑: 에러 메시지 자동 숨김
 * - 테마 토글 버튼 클릭
 * - 필터 버튼 클릭
 */
function setupEventListeners() {
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const themeToggle = document.getElementById("theme-toggle");

  // 폼 제출 이벤트 (버튼 클릭 + Enter 키 모두 처리)
  form.addEventListener("submit", function (event) {
    event.preventDefault(); // 기본 폼 제출 동작 방지
    addTodo();
  });

  // 입력창에 타이핑 시 에러 메시지 자동 숨김
  input.addEventListener("input", function () {
    if (input.value.trim()) {
      hideError();
    }
  });

  // 테마 토글 버튼 클릭 시 다크/라이트 전환
  themeToggle.addEventListener("click", function () {
    toggleTheme();
  });

  // 필터 버튼 클릭 이벤트 (이벤트 위임 방식)
  // 필터 버튼들의 공통 부모 요소에 이벤트를 등록해 효율적으로 처리
  const filterContainer = document.getElementById("filter-container");
  filterContainer.addEventListener("click", function (event) {
    // 클릭된 요소 또는 그 부모 중 filter-btn 클래스를 가진 버튼 찾기
    const btn = event.target.closest(".filter-btn");
    if (btn) {
      setFilter(btn.dataset.filter);
    }
  });
}


// ============================================
// 10. 앱 초기화 함수
// ============================================

/**
 * 앱을 초기화합니다.
 * - 저장된 테마를 불러와 적용합니다.
 * - localStorage에서 todos를 불러옵니다.
 * - 필터 UI를 초기화합니다.
 * - 화면을 렌더링합니다.
 * - 이벤트 리스너를 등록합니다.
 */
function init() {
  loadTheme();            // 저장된 테마 적용
  todos = loadTodos();    // 저장된 데이터 불러오기
  updateFilterUI();       // 필터 탭 초기 스타일 적용
  renderTodo();           // 화면 렌더링
  setupEventListeners();  // 이벤트 리스너 등록
}

// ============================================
// 앱 시작 - DOM이 준비되면 init() 실행
// ============================================
document.addEventListener("DOMContentLoaded", init);
