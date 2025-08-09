// dashboardAlumnos.js
// Script para poblar dinámicamente el dashboard del alumno

// Datos simulados (puedes reemplazar por datos reales de tu backend)
const studentData = {
    name: "Juan Pérez",
    courses: [
        { name: "Matemáticas", teacher: "Prof. García", progress: 85 },
        { name: "Historia", teacher: "Prof. López", progress: 70 },
        { name: "Inglés", teacher: "Prof. Smith", progress: 92 }
    ],
    tasks: [
        { subject: "Matemáticas", title: "Ejercicios de Álgebra", due: "2024-06-15", status: "Pendiente" },
        { subject: "Historia", title: "Ensayo Revolución", due: "2024-06-17", status: "Pendiente" },
        { subject: "Inglés", title: "Presentación Oral", due: "2024-06-10", status: "Completada" }
    ],
    average: 8.7
};

// Mostrar nombre del alumno
document.getElementById('studentName').textContent = studentData.name;

// Mostrar estadísticas rápidas
document.getElementById('activeCourses').textContent = studentData.courses.length;
document.getElementById('pendingTasks').textContent = studentData.tasks.filter(t => t.status === "Pendiente").length;
document.getElementById('averageGrade').textContent = studentData.average;

// Mostrar cursos
const coursesList = document.getElementById('coursesList');
studentData.courses.forEach(course => {
    const div = document.createElement('div');
    div.className = 'course-card';
    div.innerHTML = `
        <h4>${course.name}</h4>
        <p>Profesor: ${course.teacher}</p>
        <p>Progreso: ${course.progress}%</p>
    `;
    coursesList.appendChild(div);
});

// Mostrar tareas
const tasksTableBody = document.getElementById('tasksTable').querySelector('tbody');
studentData.tasks.forEach(task => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${task.subject}</td>
        <td>${task.title}</td>
        <td>${task.due}</td>
        <td class="${task.status === 'Pendiente' ? 'status-pending' : 'status-completed'}">${task.status}</td>
    `;
    tasksTableBody.appendChild(tr);
});