// A simulated database of shared lists
const database = {
  "list1": {
    pin: "MTIzNA==", // base64 encoded "1234"
    // todos are stored encoded with the PIN, here using format: btoa(pin + ":" + todo)
    todos: [
      btoa("1234:Buy groceries"),
      btoa("1234:Walk the dog"),
      btoa("1234:Call Alice"),
    ]
  },
  "list2": {
    pin: "NTY3OA==", // base64 encoded "5678"
    todos: [
      btoa("5678:Finish project"),
      btoa("5678:Book flight tickets"),
    ]
  }
};

// Util to get query parameters as an object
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

// Persist created list IDs in localStorage under key "sharedLists"
// It will be an array of objects: { id: string, pin: string }
function saveCreatedList(listId, encodedPin) {
  const lists = JSON.parse(localStorage.getItem("sharedLists") || "[]");
  lists.push({ id: listId, pin: encodedPin });
  localStorage.setItem("sharedLists", JSON.stringify(lists));
}

// Encoding and decoding utility functions for todo items
function encodeTodo(pin, todo) {
  // Format: pin:todo, then base64 encoded
  return btoa(pin + ":" + todo);
}

function decodeTodo(pin, encodedTodo) {
  try {
    const decoded = atob(encodedTodo);
    // Ensure that the todo was encoded with the same pin by checking prefix
    const prefix = pin + ":";
    if (decoded.startsWith(prefix)) {
      return decoded.substring(prefix.length);
    }
    // If not, return the full decoded string (fallback)
    return decoded;
  } catch (e) {
    console.error("Error decoding todo:", e);
    return encodedTodo;
  }
}

// DOM Elements for Todo and PIN validation
const todoContainer = document.getElementById("todo-container");
const pinContainer = document.getElementById("pin-container");
const noListContainer = document.getElementById("no-list");
const createListContainer = document.getElementById("create-list-container");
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
let currentPassword = null; // Will hold the correct password after PIN submission

// Initialize the page: if a query string exists and corresponds to a list,
// then hide the creation container and prompt for password.
function init() {
  const params = getQueryParams();
  if (params.list && database[params.list]) {
    currentListId = params.list;
    noListContainer.classList.add("hidden");
    pinContainer.classList.remove("hidden");
    createListContainer.classList.add("hidden");
  } else {
    // Show the "no list" message if no valid list is specified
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

// Decode all todos using the provided pin
function decodeTodos(pin) {
  currentListData.todos = currentListData.todos.map(encodedTodo => decodeTodo(pin, encodedTodo));
}

// Render the todo list items
function renderTodos() {
  todoListEl.innerHTML = "";
  currentListData.todos.forEach((todo, index) => {
    const li = document.createElement("li");
    li.textContent = todo;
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

// Add new todo to the list and re-render; encode the new todo with current password before storage
function addTodo(event) {
  event.preventDefault();
  const todoText = newTodoInput.value.trim();
  if (todoText !== "") {
    const encodedTodo = encodeTodo(currentPassword, todoText);
    currentListData.todos.push(encodedTodo);
    // Decode list again before rendering so display remains in plain text
    decodeTodos(currentPassword);
    newTodoInput.value = "";
    renderTodos();
  }
}

// Event Listener for PIN submission: on load, if query string exists,
// user is prompted for the PIN, and on correct PIN, list data is rendered.
pinSubmitBtn.addEventListener("click", () => {
  const enteredPin = pinInput.value.trim();
  loadList();
  if (validatePIN(enteredPin)) {
    currentPassword = enteredPin;
    // Decode todos using the correct password
    decodeTodos(enteredPin);
    pinContainer.classList.add("hidden");
    todoContainer.classList.remove("hidden");
    renderTodos();
  } else {
    pinError.classList.remove("hidden");
  }
});

// Event Listener for adding a to-do item
addTodoForm.addEventListener("submit", addTodo);

// Event Listener for creating a new list with initial todos
createListForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const pin = createPinInput.value.trim();
  if (pin === "") return;
  const newListId = "list" + Date.now();
  const encodedPin = btoa(pin);
  let initialTodos = [];
  if (initialTodosInput.value.trim() !== "") {
    // Encode each todo item with the PIN
    initialTodos = initialTodosInput.value.split('\n')
      .map(item => item.trim())
      .filter(item => item)
      .map(todo => encodeTodo(pin, todo));
  }
  // Fix: Ensure the new list is added to the database simulation
  database[newListId] = {
    pin: encodedPin,
    todos: initialTodos
  };
  saveCreatedList(newListId, encodedPin);
  // Update the share link to include the new list id in the query string
  const shareURL = `https://websim.ai/@api/sharedlist?list=${newListId}`;
  shareLinkAnchor.href = shareURL;
  shareLinkAnchor.textContent = shareURL;
  sharePinDisplay.textContent = pin;
  createdListInfo.classList.remove("hidden");
  // Optionally update the URL so that the user can immediately access the new list if desired
  history.pushState(null, "", `?list=${newListId}`);
  // Reset the creation form fields
  createPinInput.value = "";
  initialTodosInput.value = "";
});

// Initialize on load
init();