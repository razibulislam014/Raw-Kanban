const modal = document.getElementById("modal");
const addColumn = document.getElementById("addColumn");
const closeModal = document.getElementById("closeModal");
const taskClose = document.getElementById("taskClose");
const taskDetails = document.getElementById("taskDetails");
const editTask = document.getElementById("editTask");
const createTask = document.getElementById("createTask");
const createTaskBtn = document.getElementById("createTaskBtn");
const closeCreateTask = document.getElementById("closeCreateTask");

function showModal() {
  modal.style.display = "block";
}
function closeModalFun() {
  modal.style.display = "none";
}
function taskCloseFun() {
  taskDetails.style.display = "none";
}
function taskOpenFun() {
  taskDetails.style.display = "block";
}
function createTaskCloseFun() {
  createTask.style.display = "none";
}
function createTaskOpenFun() {
  createTask.style.display = "block";
}

addColumn.addEventListener("click", showModal);
closeModal.addEventListener("click", closeModalFun);
taskClose.addEventListener("click", taskCloseFun);
editTask.addEventListener("click", taskOpenFun);
createTaskBtn.addEventListener("click", createTaskOpenFun);
closeCreateTask.addEventListener("click", createTaskCloseFun);
