// A simulated database of shared lists
const database = {
  "list1": {
    pin: "1234",
    todos: ["Buy groceries", "Walk the dog", "Call Alice"]
  },
  "list2": {
    pin: "5678",
    todos: ["Finish project", "Book flight tickets"]
  }
};

// Utility to get query parameters as an object
function getQueryParams() {
  const params = {};
  window.location.search.substring(1).split('&').forEach(pair => {
    if(pair) {
      const [key, value] = pair.split('=');
      params[decodeURIComponent(key)] = decodeURIComponent(value || '');
    }
  });
  return params;
}

// DOM Elements
const todoContainer = document.getElementById("todo-container");
const pinContainer = document.getElementById("pin-container");
const noListContainer = document.getElementById("no-list");
const todoListEl = document.getElementById("todo-list");
const addTodoForm = document.getElementById("add-todo-form");
const newTodoInput = document.getElementById("new-todo");
const pinInput = document.getElementById("pin-input");
const pinSubmitBtn = document.getElementById("pin-submit");
const pinError = document.getElementById("pin-error");

let currentListId = null;
let currentListData = null;

// Initialize the page
function init() {
  const params = getQueryParams();
  if (params.list && database[params.list]) {
    currentListId = params.list;
   ! noListContainer.classList.add("hidden");
    pinContainer.classList.remove("hidden");
  } else {
    noListContainer.classList.remove("hidden");
  }
}

// Validate PIN
function validatePIN(pin) {
  if (currentListData && currentListData.pin === pin) {
    return true;
  }
  return false;
}

// Load list data from the "database"
function loadList() {
  currentListData = database[currentListId];
}

// Render the todo list items
function renderTodos() {
  todoListEl.innerHTML = "";
  currentListData.todos.forEach((todo, index) => {
    const li = document.createElement("li");
    li.textContent = todo;
    // Add a delete button for each item
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => {
      currentListData.todos.splice(index, 1);
      renderTodos();
    });
    li.appendChild(delBtn);
    todoListEl.appendChild(li);
  });
}

// Add new todo to the list and re-render
function addTodo(event) {
  event.preventDefault();
  const todoText = newTodoInput.value.trim();
  if (todoText !== "") {
    currentListData.todos.push(todoText);
    newTodoInput.value = "";
    renderTodos();
  }
}

// Event Listeners
pinSubmitBtn.addEventListener("click", () => {
  const enteredPin = pinInput.value.trim();
  loadList();
  if (validatePIN(enteredPin)) {
    pinContainer.classList.add("hidden");
    todoContainer.classList.remove("hidden");
    renderTodos();
  } else {
    pinError.classList.remove("hidden");
  }
});

addTodoForm.addEventListener("submit", addTodo);

// Initialize on load
init();