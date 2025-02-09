// A simulated database of shared lists
const database = {
  "list1": {
    pin: "MTIzNA==", // base64 encoded "1234"
    todos: ["Buy groceries", "Walk the dog", "Call Alice"]
  },
  "list2": {
    pin: "NTY3OA==", // base64 encoded "5678"
    todos: ["Finish project", "Book flight tickets"]
  }
};

// Util to get query parameters as an object
function getQueryParams() {
  const params = {};
  window.location.search.substring(1)
    .split('&')
    .forEach(pair => {
      if(pair) {
        const [key, value] = pair.split('=');
        params[decodeURIComponent(key)] = decodeURIComponent(value || '');
      }
    });
  return params;
}

// Persist created list IDs in localStorage under key "sharedLists"
// It will be an array of objects: { id: string, pin: string }
function saveCreatedList(listId, encodedPin) {
  const lists = JSON.parse(localStorage.getItem("sharedLists") || "[]");
  lists.push({ id: listId, pin: encodedPin });
  localStorage.setItem("sharedLists", JSON.stringify(lists));
}

// DOM Elements for Todo and PIN validation
const todoContainer = document.getElementById("todo-container");
const pinContainer = document.getElementById("pin-container");
const noListContainer = document.getElementById("no-list");
const todoListEl = document.getElementById("todo-list");
const addTodoForm = document.getElementById("add-todo-form");
const newTodoInput = document.getElementById("new-todo");
const pinInput = document.getElementById("pin-input");
const pinSubmitBtn = document.getElementById("pin-submit");
const pinError = document.getElementById("pin-error");

// DOM Elements for creating a new list
const createListForm = document.getElementById("create-list-form");
const createPinInput = document.getElementById("create-pin");
const initialTodosInput = document.getElementById("initial-todos");
const createdListInfo = document.getElementById("created-list-info");
const shareLinkAnchor = document.getElementById("share-link");
const sharePinDisplay = document.getElementById("share-pin");

let currentListId = null;
let currentListData = null;

// Initialize the page on load
function init() {
  const params = getQueryParams();
  // If query string contains a list id and exists in our database, immediately prompt for PIN
  if (params.list && database[params.list]) {
    currentListId = params.list;
    noListContainer.classList.add("hidden");
    pinContainer.classList.remove("hidden");
    // Auto focus on the PIN input field for better UX
    pinInput.focus();
  } else {
    // If no valid list is specified, display the corresponding message
    noListContainer.classList.remove("hidden");
  }
}

// Validate PIN using base64 encoding for comparison
function validatePIN(pin) {
  if (currentListData && currentListData.pin === btoa(pin)) {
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

// Event Listener for PIN submission
pinSubmitBtn.addEventListener("click", () => {
  const enteredPin = pinInput.value.trim();
  loadList();
  if (validatePIN(enteredPin)) {
    // Hide encrypted pin prompt and display to-do list
    pinContainer.classList.add("hidden");
    todoContainer.classList.remove("hidden");
    renderTodos();
  } else {
    pinError.classList.remove("hidden");
    // Optionally, clear the PIN field and refocus for a better user experience
    pinInput.value = "";
    pinInput.focus();
  }
});

// Event Listener for adding a to-do item
addTodoForm.addEventListener("submit", addTodo);

// Event Listener for creating a new list with initial todos
createListForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const pin = createPinInput.value.trim();
  if (pin === "") return;
  // Generate a unique list ID (e.g., using timestamp)
  const newListId = "list" + Date.now();
  // Encode the pin using base64
  const encodedPin = btoa(pin);
  // Get initial todos from textarea, splitting by newlines and filtering empty strings
  let initialTodos = [];
  if (initialTodosInput.value.trim() !== "") {
    initialTodos = initialTodosInput.value.split('\n').map(item => item.trim()).filter(item => item);
  }
  // Create a new list in our simulated database with encoded pin and initial todos
  database[newListId] = {
    pin: encodedPin,
    todos: initialTodos
  };
  // Persist the created list in localStorage
  saveCreatedList(newListId, encodedPin);
  // Prepare shareable URL
  const shareURL = `${window.location.origin + window.location.pathname}?list=${newListId}`;
  shareLinkAnchor.href = shareURL;
  shareLinkAnchor.textContent = shareURL;
  sharePinDisplay.textContent = pin;
  createdListInfo.classList.remove("hidden");
  // Clear the create PIN and initial todos fields
  createPinInput.value = "";
  initialTodosInput.value = "";
});

// Initialize on load
init();