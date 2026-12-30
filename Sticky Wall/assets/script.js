let todos = [];
let filter = "all";
let loading = true;

const notes = document.getElementById("notes");
const info = document.getElementById("info");
const errorText = document.getElementById("error");
const addBox = document.getElementById("addBox");
const newTodo = document.getElementById("newTodo");
const addButton = document.getElementById("addButton");
const search = document.getElementById("search");


async function loadTodos() {
  showTodos();
  try {
    const response = await fetch("https://dummyjson.com/todos?limit=11");
    if (!response.ok) {
      throw new Error();
    }
    const data = await response.json();
    todos = data.todos;
  } catch (error) {
    errorText.textContent = "Could not load to-dos.";
  }
  loading = false;
  showTodos();
}


async function addTodo() {
  const text = newTodo.value.trim();
  if (text === "") {
    errorText.textContent = "Please write something.";
    return;
  }
  addButton.disabled = true;
  try {
    const response = await fetch("https://dummyjson.com/todos/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ todo: text, completed: false, userId: 5 })
    });
    if (!response.ok) {
      throw new Error();
    }
    const todo = await response.json();
    todo.id = Date.now();
    todo.isLocal = true;
    todos.push(todo);
    newTodo.value = "";
    addBox.hidden = true;
    errorText.textContent = "";
    showTodos();
  } catch (error) {
    errorText.textContent = "Could not add the to-do.";
  }
  addButton.disabled = false;
}


async function changeTodo(todo) {
  try {
    if (!todo.isLocal) {
      const response = await fetch("https://dummyjson.com/todos/" + todo.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed })
      });
      if (!response.ok) {
        throw new Error();
      }
    }
    todo.completed = !todo.completed;
    errorText.textContent = "";
  } catch (error) {
    errorText.textContent = "Could not update the to-do.";
  }
  showTodos();
}


async function removeTodo(todo) {
  try {
    if (!todo.isLocal) {
      const response = await fetch("https://dummyjson.com/todos/" + todo.id, { method: "DELETE" });
      if (!response.ok) {
        throw new Error();
      }
    }
    todos.splice(todos.indexOf(todo), 1);
    errorText.textContent = "";
  } catch (error) {
    errorText.textContent = "Could not delete the to-do.";
  }
  showTodos();
}

function addElement(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

function showTodos() {
  notes.textContent = "";

  let done = 0;
  for (let i = 0; i < todos.length; i++) {
    if (todos[i].completed) {
      done++;
    }
  }
  document.getElementById("allCount").textContent = todos.length;
  document.getElementById("completedCount").textContent = done;
  document.getElementById("pendingCount").textContent = todos.length - done;

  if (loading) {
    info.textContent = "Loading…";
    return;
  }

  let shown = 0;
  for (let i = 0; i < todos.length; i++) {
    const todo = todos[i];
    if (filter === "pending" && todo.completed) continue;
    if (filter === "completed" && !todo.completed) continue;
    if (!todo.todo.toLowerCase().includes(search.value.trim().toLowerCase())) continue;
    shown++;

    const note = addElement(notes, "div", "");
    note.className = "note color" + (i % 4);
    if (todo.completed) {
      note.classList.add("done");
    }
    addElement(note, "h3", todo.todo);
    addElement(note, "p", "User " + todo.userId);
    addElement(note, "p", todo.completed ? "Completed" : "Pending");

    const doneButton = addElement(note, "button", todo.completed ? "Undo" : "Done");
    doneButton.onclick = function () {
      doneButton.disabled = true;
      changeTodo(todo);
    };
    const deleteButton = addElement(note, "button", "Delete");
    deleteButton.onclick = function () {
      deleteButton.disabled = true;
      removeTodo(todo);
    };
  }

  info.textContent = shown === 0 ? "No notes found" : "";

  const plus = addElement(notes, "div", "+");
  plus.className = "note plus";
  plus.onclick = function () {
    addBox.hidden = false;
    newTodo.focus();
  };
}

function selectFilter(name) {
  filter = name;
  document.querySelector(".selected").classList.remove("selected");
  document.getElementById(name).classList.add("selected");
  showTodos();
}

document.getElementById("all").onclick = function () { selectFilter("all"); };
document.getElementById("pending").onclick = function () { selectFilter("pending"); };
document.getElementById("completed").onclick = function () { selectFilter("completed"); };
document.getElementById("closeButton").onclick = function () { addBox.hidden = true; };
addButton.onclick = addTodo;
search.oninput = showTodos;

loadTodos();
