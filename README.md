# ✅ Todo List 앱

HTML + Tailwind CSS + 바닐라 JavaScript로 만든 Todo List 웹 앱입니다.  
단일 파일 구조로 실행 가능하며, localStorage를 통해 데이터를 영구 저장합니다.

---

## 🛠 기술 스택

| 기술 | 버전 / 방식 | 용도 |
|------|------------|------|
| HTML5 | - | 시멘틱 태그 기반 구조 작성 |
| Tailwind CSS | CDN (v3) | 유틸리티 클래스 기반 스타일링, 다크 모드 |
| Vanilla JavaScript | ES6+ | 상태 관리, DOM 조작, localStorage |

> ⚠️ React, Vue, TypeScript, jQuery 등 외부 프레임워크/라이브러리 사용 없음

---

## 📋 요구사항 및 프롬프트 정리

### 기술 조건
- React, Vue, TypeScript, jQuery 사용 금지
- 하나의 `index.html` 파일에서 실행 가능하도록 작성
- Tailwind CSS는 CDN 방식 사용
- 초보자가 읽기 쉬운 코드로 작성
- 유지보수하기 쉽도록 함수 단위로 코드 분리
- 코드에 적절한 주석 포함

### HTML 구조 조건
- 시멘틱 태그 적극 사용 (`<main>`, `<section>`, `<header>`, `<footer>`, `<ul>`, `<li>`)
- 불필요한 `<div>` 남발 금지
- 접근성을 고려해 `label`, `button type`, `aria-*` 속성 적절히 사용
- 의미 있는 `id`, `class` 네이밍

### 필수 기능
1. Todo 입력 및 추가
2. 빈 값 / 공백만 입력한 경우 추가 방지
3. Todo 목록 표시
4. 완료 / 미완료 토글
5. Todo 삭제
6. 추가 / 완료 / 삭제 시 즉시 화면 갱신
7. localStorage 저장 (새로고침 후에도 유지)

### JavaScript 구현 조건
- `todos` 배열 기반 상태 관리
- `renderTodo()` 함수로 화면 렌더링 관리
- localStorage 관련 함수 분리
- 이벤트 리스너 분리

---

## 📁 코드 구조 설명

### 파일 구조

```
project2/
├── index.html   # HTML 구조 + Tailwind CDN 연결
├── script.js    # 모든 JavaScript 로직
└── README.md    # 프로젝트 설명 문서
```

---

### HTML 구조

```
<body>
  <main>
    <section>                    ← Todo 앱 카드
      <header>                   ← 앱 제목 + 다크/라이트 토글 스위치
      <form id="todo-form">      ← Todo 입력 폼 (input + 추가 버튼)
      <p id="error-message">     ← 빈 값 입력 시 경고 메시지
      <section>                  ← Todo 목록 영역
        <div>                    ← 총 개수 / 완료 개수 요약
        <div id="filter-container"> ← 필터 탭 (전체 / 미완료 / 완료)
        <ul id="todo-list">      ← Todo 아이템 목록 (동적 생성)
        <p id="empty-message">   ← 빈 상태 안내 메시지
    <footer>                     ← 남은 할 일 개수 표시
```

---

### JavaScript 함수 설명 (`script.js`)

#### 상태 변수
| 변수 | 타입 | 설명 |
|------|------|------|
| `todos` | `Array` | 전체 Todo 목록. 각 항목은 `{ id, text, completed }` |
| `currentFilter` | `String` | 현재 선택된 필터 (`"all"` \| `"active"` \| `"completed"`) |

#### localStorage 관련 함수
| 함수 | 설명 |
|------|------|
| `loadTodos()` | localStorage에서 todos 배열을 불러옵니다 |
| `saveTodos()` | 현재 todos 배열을 localStorage에 저장합니다 |

#### 테마(다크/라이트) 관련 함수
| 함수 | 설명 |
|------|------|
| `loadTheme()` | 저장된 테마를 불러와 적용합니다 |
| `toggleTheme()` | 다크/라이트 모드를 전환하고 저장합니다 |
| `updateToggleUI(isDark)` | 토글 스위치의 시각적 상태를 업데이트합니다 |

#### 필터 관련 함수
| 함수 | 설명 |
|------|------|
| `setFilter(filter)` | 필터를 변경하고 화면을 갱신합니다 |
| `updateFilterUI()` | 활성화된 필터 탭 버튼의 스타일을 업데이트합니다 |
| `getFilteredTodos()` | 현재 필터에 맞는 todos 배열을 반환합니다 |

#### Todo CRUD 함수
| 함수 | 설명 |
|------|------|
| `addTodo()` | 새로운 Todo를 추가합니다 (빈 값 방지 포함) |
| `deleteTodo(id)` | 특정 Todo를 삭제합니다 |
| `toggleTodo(id)` | 특정 Todo의 완료/미완료 상태를 토글합니다 |

#### Todo 수정 함수
| 함수 | 설명 |
|------|------|
| `startEditTodo(id)` | 편집 모드로 전환합니다 (라벨 → 인라인 input) |
| `finishEditTodo(id, newText)` | 수정을 완료하고 저장합니다 |
| `cancelEditTodo(id)` | 수정을 취소하고 원래 상태로 되돌립니다 |

#### 화면 렌더링 함수
| 함수 | 설명 |
|------|------|
| `renderTodo()` | todos 배열을 기반으로 화면 전체를 갱신합니다 |
| `createTodoItem(todo)` | 단일 Todo 아이템의 DOM 요소를 생성하여 반환합니다 |

#### 에러 메시지 함수
| 함수 | 설명 |
|------|------|
| `showError()` | 에러 메시지를 표시하고 입력창에 빨간 테두리를 추가합니다 |
| `hideError()` | 에러 메시지를 숨기고 입력창 테두리를 원래대로 되돌립니다 |

#### 초기화 함수
| 함수 | 설명 |
|------|------|
| `setupEventListeners()` | 모든 이벤트 리스너를 등록합니다 |
| `init()` | 앱을 초기화합니다 (테마 → 데이터 → 렌더링 → 이벤트 순서) |

#### 핵심 데이터 흐름
```
데이터 변경 (add / delete / toggle / edit)
  → saveTodos()       // localStorage 저장
  → renderTodo()      // 화면 갱신
```

---

## 🔧 추가 수정 사항 정리

초기 요구사항 이후 피드백을 반영하여 아래 기능들을 추가/수정했습니다.

| 구분 | 내용 |
|------|------|
| 푸터 변경 | "할 일은 자동으로 저장됩니다" 문구 → **남은 할 일 개수** 실시간 표시 |
| 다크/라이트 토글 | 이모지 버튼 → **슬라이딩 온오프 스위치** UI로 교체 |
| 수정 기능 추가 | ✏️ 버튼 클릭으로 인라인 편집 모드 진입 (Enter 저장 / Escape 취소) |
| 수정 버튼 아이콘 | 이모지(✏️) → **단색 SVG 아이콘**으로 교체 (삭제 버튼과 통일감) |
| 더블클릭 편집 제거 | 연필 버튼으로 통일, 더블클릭 편집 이벤트 제거 |
| 다크모드 버그 수정 | 수정/삭제 버튼 색상 (`dark:text-gray-600` → `dark:text-gray-400`) |
| 완료 배경 버그 수정 | 존재하지 않는 `dark:bg-gray-750` → `dark:bg-gray-700`으로 수정 |
| 필터 기능 추가 | **전체 / 미완료 / 완료** 탭 필터 기능 추가 |

---

## 📝 프로젝트 전체 요약

1. HTML + Tailwind CSS + 바닐라 JavaScript만 사용하여 외부 프레임워크 없이 Todo List 앱을 구현했습니다.
2. todos 배열로 상태를 관리하고, 데이터가 변경될 때마다 `renderTodo()`를 호출하는 단방향 렌더링 패턴을 적용했습니다.
3. localStorage를 통한 데이터 영속성, 다크/라이트 테마, 필터링, 인라인 수정 등 실용적인 기능을 모두 갖춘 완성도 높은 앱입니다.
