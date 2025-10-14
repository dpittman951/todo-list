/*
Things that I need
title
description
due date
priority
notes
checklist
*/
let projects = [];

function createTask(title, description, dueDate, priority, notes="") {
    function render(container) {
      const taskDiv = document.createElement("div");
      taskDiv.classList.add("task");

      taskDiv.style.border = `1px solid ${getBorderColor(priority)}`;
  
      taskDiv.innerHTML = `
        <h4>${title}</h4>
        <div class="task-info">
            <p><strong>Description:</strong> ${description || "No description"}</p>
            <p><strong>Due:</strong> ${dueDate || "N/A"}</p>
            <p><strong>Priority:</strong> ${priority || "None"}</p>
            <p><strong>Notes:</strong> ${notes || "None"}</p>
        </div>
      `;
  
      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete Task";
      deleteBtn.addEventListener("click", () => {
        container.removeChild(taskDiv);
        const project = projects.find(p =>
            p.tasks.some(t => t.title === title && t.description === description)
          );
          if (project) {
            project.tasks = project.tasks.filter(t => t.title !== title || t.description !== description);
          }
          saveProjects();
      });
  
      taskDiv.appendChild(deleteBtn);
      container.appendChild(taskDiv);
    }
    return { title, description, dueDate, priority, notes, render };
}


function createProject(title, description, dueDate, priority){
    const tasks = [];
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    function render(container) {
        //Create elements
        const projectDiv = document.createElement("div");
        projectDiv.classList.add("project");

        projectDiv.style.border =`1px solid ${getBorderColor(priority)}`;

        projectDiv.innerHTML =`
            <h2>${title}</h2>
            <div class="project-info">
                <p><strong>Description:</strong> ${description || "No description"}</p>
                <p><strong>Due:</strong> ${dueDate || "N/A"}</p>
                <p><strong>Priority:</strong> ${priority || "None"}</p>
            </div>
        `;

        const taskContainer = document.createElement("div");
        taskContainer.classList.add("task-container");
        
        const taskForm = document.createElement("form");
        taskForm.classList.add("task-form");
        taskForm.style.display = "none";
        taskForm.innerHTML =`
            <input type="text" name="task-title" placeholder="Task title" required />
            <input type="text" name="task-desc" placeholder="Description" />
            <input type="date" name="task-date" />
            <select name="task-priority">
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            </select>
            <input type="text" name="task-notes" placeholder="Notes" />
            <button type="submit">Add Task</button>
        `;

        const addTaskBtn = document.createElement("button");
        addTaskBtn.textContent = "Add Task";
        addTaskBtn.addEventListener("click", () =>{
            taskForm.style.display = taskForm.style.display === "none" ? "flex":"none";
        });

        taskForm.addEventListener("submit", (e)=>{
            e.preventDefault();

            const taskTitle = taskForm.querySelector('[name="task-title"]').value;
            const taskDesc= taskForm.querySelector('[name="task-desc"]').value;
            const taskDate = taskForm.querySelector('[name="task-date"]').value;
            const taskPriority = taskForm.querySelector('[name="task-priority"]').value;
            const taskNotes = taskForm.querySelector('[name="task-notes"]').value;

            const newTask = createTask(taskTitle, taskDesc, taskDate, taskPriority, taskNotes);
            tasks.push(newTask);

            //update gloabal data
            const storedProject = projects.find(p => p.id === id);
            if (storedProject) {
              storedProject.tasks.push({
                title: taskTitle,
                description: taskDesc,
                dueDate: taskDate,
                priority: taskPriority,
                notes: taskNotes
              });
            }

            saveProjects();
            newTask.render(taskContainer);
            requestAnimationFrame(() => {
                taskContainer.lastChild.scrollIntoView({ behavior: "smooth", block: "start" });
            });

            taskForm.reset();
            taskForm.style.display ="none";
        });

        //Create a delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete Project";
        deleteBtn.addEventListener("click", () => {
            container.removeChild(projectDiv);
            projects = projects.filter(p => p.id !== id);
            saveProjects();
        });
        projectDiv.append(addTaskBtn, taskForm, taskContainer, deleteBtn);
        container.appendChild(projectDiv);
        return projectDiv;
    }

      return { id, title, description, dueDate, priority, render, tasks };
}



const container = document.getElementById("projects");
const projectButton = document.getElementById("create-project-button");
const projectForm = document.getElementById("project-form");
const formOverlay = document.getElementById("form-overlay");
const cancelForm = document.getElementById("cancel-form");

projectButton.addEventListener("click", () => {
    formOverlay.style.display =  "flex";
});

cancelForm.addEventListener("click", () =>{
    formOverlay.style.display = "none";
    projectForm.reset();
});

projectForm.addEventListener("submit", (e) =>{
    e.preventDefault();

    const name = document.getElementById("project-title").value;
    const description = document.getElementById("description").value;
    const date = document.getElementById("due-date").value;
    const priority = document.getElementById("priority").value;

    const project = createProject(name, description, date, priority);
    projects.push({
        id: project.id,
        title: name,
        description,
        dueDate: date,
        priority,
        tasks: []
    });
    saveProjects();
    const projectDiv = project.render(container);
     requestAnimationFrame(() => {//waits until page finishes rendering
        projectDiv.scrollIntoView({ behavior: "smooth", block: "start" });
    });//scrolls to new project automatically

    projectForm.reset();
    formOverlay.style.display = "none";
});

//save to localStorage
function saveProjects(){
    safeSetItem("projects", JSON.stringify(projects));
}

//load fromlocalStorage
function loadProjects(){
    try{
        const data = JSON.parse(localStorage.getItem("projects"));
        if(Array.isArray(data)){
            projects = data;
        }else{
            projects = [];
        }
    }catch(err){
        console.warn("Error loading projects:", err);
        projects = [];
    }
}

document.addEventListener("DOMContentLoaded", ()=>{
    loadProjects();

    //Only creates default if no other projects exist
    if (projects.length === 0) {
        const currentDate = new Date().toLocaleDateString();
        const defaultProject = createProject("Daily Tasks", "Tasks to Complete", currentDate, "Low");
        projects.push({
            id: defaultProject.id,
            title: defaultProject.title,
            description: defaultProject.description,
            dueDate: defaultProject.dueDate,
            priority: defaultProject.priority,
            tasks: []
        });
        saveProjects();
        defaultProject.render(document.getElementById("projects"));
    }else{
        projects.forEach(p => {
            const project = createProject(p.title, p.description, p.dueDate, p.priority);
            const projectDiv = project.render(container);
            const taskContainer = projectDiv.querySelector(".task-container");

            p.tasks?.forEach(t =>{
                const task = createTask(t.title, t.description, t.dueDate, t.priority, t.notes);
                task.render(taskContainer);
            });
        });
    }
});

function safeSetItem(key, value){
    try {
        localStorage.setItem(key, value);
    } catch (e) {
        console.error("localStorage write failed:",e);
    }
}

function getBorderColor(priority) {
    switch (priority) {
      case "High": return "red";
      case "Medium": return "orange";
      case "Low": 
      default: return "green";
    }
  }