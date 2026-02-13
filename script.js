document.addEventListener('DOMContentLoaded', loadTasks);
document.getElementById('addTaskBtn').addEventListener('click', addTask);
document.getElementById('taskInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter'){
        addTask();
    }
});
function addTask(){
    const taskInput = document.getElementById('taskInput');
    const taskText = taskInput.value.trim();
    if (taskText === ''){
        alert('Введите текст задачи');
        return;
    }
    const taskId = 'task-' + Date.now();
    const taskCard = createTaskCard(taskId, taskText);
    document.getElementById('todo-content').appendChild(taskCard);
    saveTasks();
    taskInput.value = '';
}
function createTaskCard(id, text){
    const taskCard = document.createElement('div');
    taskCard.className = 'task-card';
    taskCard.id = id;
    taskCard.draggable = true;
    taskCard.ondragstart = drag;
    const now = new Date();
    const timeString = now.toLocaleTimeString('ru-RU', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    taskCard.innerHTML = `
        <p>${text}</p>
        <small>Создано: ${timeString}</small>
    `;
    return taskCard;
}
function drag(event){
    event.dataTransfer.setData('text', event.target.id);
}
function allowDrop(event){
    event.preventDefault();
    const columnContent = event.target.closest('.column-content');
    if (columnContent) {
        columnContent.classList.add('highlight');
    }
}
function drop(event){
    event.preventDefault();
    const columnContent = event.target.closest('.column-content');
    if (columnContent) {
        columnContent.classList.remove('highlight');
        const data = event.dataTransfer.getData('text');
        const draggedElement = document.getElementById(data);
        if (draggedElement && columnContent !== draggedElement.parentElement) {
            columnContent.appendChild(draggedElement);
            saveTasks();
        }
    }
}
function saveTasks(){
    const columns = ['todo','inprogress','done'];
    const tasksData = {};
    columns.forEach(columnId =>{
        const columnContent = document.getElementById(`${columnId}-content`);
        const tasks = columnContent.querySelectorAll('.task-card');
        tasksData[columnId] = Array.from(tasks).map(task =>({
            id: task.id,
            text: task.querySelector('p').textContent,
            time: task.querySelector('small').textContent
        }));
    });
    localStorage.setItem('kanbanTasks', JSON.stringify(tasksData));
}
function loadTasks(){
    const savedTasks = localStorage.getItem('kanbanTasks');
    if (savedTasks){
        const tasksData = JSON.parse(savedTasks);
        const columns = ['todo', 'inprogress', 'done'];
        columns.forEach(columnId =>{
            const columnContent = document.getElementById(`${columnId}-content`);
            columnContent.innerHTML = '';
            if (tasksData[columnId]){
                tasksData[columnId].forEach(task =>{
                    const taskCard = document.createElement('div');
                    taskCard.className = 'task-card';
                    taskCard.id = task.id;
                    taskCard.draggable = true;
                    taskCard.ondragstart = drag;
                    taskCard.innerHTML = `
                        <p>${task.text}</p>
                        <small>${task.time}</small>
                    `;
                    columnContent.appendChild(taskCard);
                });
            }
        });
    }
}
document.querySelectorAll('.column-content').forEach(column =>{
    column.addEventListener('dragleave', function(){
        this.classList.remove('highlight');
    });
});