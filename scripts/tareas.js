// JavaScript para la página de tareas
document.addEventListener('DOMContentLoaded', function() {
    // Datos simulados de tareas
    const tasksData = [
        {
            id: 1,
            title: 'Ensayo sobre la Revolución Mexicana',
            subject: 'Historia',
            teacher: 'Prof. Roberto Sánchez',
            description: 'Redactar un ensayo de 3 páginas sobre las causas y consecuencias de la Revolución Mexicana.',
            dueDate: '2024-03-25',
            priority: 'high',
            status: 'pending',
            requirements: [
                'Mínimo 3 páginas',
                'Incluir bibliografía',
                'Formato APA',
                'Entregar en PDF'
            ],
            attachments: [
                { name: 'Guía del ensayo.pdf', type: 'pdf', icon: 'fas fa-file-pdf' },
                { name: 'Fuentes recomendadas.docx', type: 'document', icon: 'fas fa-file-word' }
            ]
        },
        {
            id: 2,
            title: 'Ejercicios de Álgebra - Capítulo 5',
            subject: 'Matemáticas',
            teacher: 'Prof. Ana García',
            description: 'Resolver todos los ejercicios del capítulo 5 sobre ecuaciones cuadráticas.',
            dueDate: '2024-03-22',
            priority: 'urgent',
            status: 'pending',
            requirements: [
                'Resolver ejercicios 1-25',
                'Mostrar procedimiento completo',
                'Verificar respuestas',
                'Entregar manuscrito o digital'
            ],
            attachments: [
                { name: 'Capítulo 5 - Ecuaciones.pdf', type: 'pdf', icon: 'fas fa-file-pdf' },
                { name: 'Formulario de referencia.jpg', type: 'image', icon: 'fas fa-image' }
            ]
        },
        {
            id: 3,
            title: 'Análisis de "Cien años de soledad"',
            subject: 'Español',
            teacher: 'Prof. Carlos Mendoza',
            description: 'Realizar un análisis literario de la obra "Cien años de soledad" de Gabriel García Márquez.',
            dueDate: '2024-03-28',
            priority: 'medium',
            status: 'pending',
            requirements: [
                'Análisis de personajes principales',
                'Identificar elementos del realismo mágico',
                'Conclusiones personales',
                'Extensión: 2-3 páginas'
            ],
            attachments: [
                { name: 'Guía de análisis literario.pdf', type: 'pdf', icon: 'fas fa-file-pdf' }
            ]
        },
        {
            id: 4,
            title: 'Experimento de Química - pH',
            subject: 'Ciencias',
            teacher: 'Prof. María López',
            description: 'Realizar experimento para medir el pH de diferentes sustancias y elaborar reporte.',
            dueDate: '2024-03-30',
            priority: 'medium',
            status: 'pending',
            requirements: [
                'Realizar 10 mediciones',
                'Tabla de resultados',
                'Análisis de datos',
                'Conclusiones científicas'
            ],
            attachments: [
                { name: 'Manual de laboratorio.pdf', type: 'pdf', icon: 'fas fa-flask' },
                { name: 'Tabla de registro.xlsx', type: 'excel', icon: 'fas fa-file-excel' }
            ]
        },
        {
            id: 5,
            title: 'Presentación oral en inglés',
            subject: 'Inglés',
            teacher: 'Prof. Jennifer Smith',
            description: 'Preparar una presentación de 5 minutos sobre un tema de interés personal.',
            dueDate: '2024-04-02',
            priority: 'low',
            status: 'pending',
            requirements: [
                'Duración: 5 minutos',
                'Uso de material visual',
                'Vocabulario del nivel',
                'Pronunciación clara'
            ],
            attachments: [
                { name: 'Rubrica de evaluación.pdf', type: 'pdf', icon: 'fas fa-file-pdf' },
                { name: 'Temas sugeridos.docx', type: 'document', icon: 'fas fa-file-word' }
            ]
        },
        {
            id: 6,
            title: 'Reporte de lectura completado',
            subject: 'Español',
            teacher: 'Prof. Carlos Mendoza',
            description: 'Reporte de lectura sobre "El Principito" - Ya entregado.',
            dueDate: '2024-03-15',
            priority: 'medium',
            status: 'completed',
            requirements: [
                'Resumen de la obra',
                'Análisis de personajes',
                'Reflexión personal'
            ],
            attachments: []
        }
    ];

    // Referencias a elementos del DOM
    const tasksList = document.getElementById('tasksList');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const sortSelect = document.getElementById('sortBy');
    const viewButtons = document.querySelectorAll('.view-btn');
    const tasksContainer = document.getElementById('tasksContainer');
    const calendarContainer = document.getElementById('calendarContainer');
    const modal = document.getElementById('taskModal');
    const uploadModal = document.getElementById('uploadModal');
    const closeModals = document.querySelectorAll('.close-modal');

    // Variables de estado
    let currentFilter = 'all';
    let currentSort = 'dueDate';
    let currentView = 'list';
    let currentDate = new Date();

    // Inicializar página
    function init() {
        renderTasks();
        updateSummaryCards();
        setupEventListeners();
        generateCalendar();
    }

    // Configurar event listeners
    function setupEventListeners() {
        // Filtros
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterButtons.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                currentFilter = e.target.dataset.filter;
                renderTasks();
            });
        });

        // Ordenamiento
        sortSelect.addEventListener('change', (e) => {
            currentSort = e.target.value;
            renderTasks();
        });

        // Vista
        viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                viewButtons.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                currentView = e.target.dataset.view;
                toggleView();
            });
        });

        // Modales
        closeModals.forEach(btn => {
            btn.addEventListener('click', closeAllModals);
        });

        // Navegación del calendario
        document.getElementById('prevMonth').addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            generateCalendar();
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            generateCalendar();
        });

        // Subida de archivos
        setupFileUpload();
    }

    // Renderizar tareas
    function renderTasks() {
        let filteredTasks = [...tasksData];

        // Aplicar filtros
        if (currentFilter !== 'all') {
            filteredTasks = filteredTasks.filter(task => {
                switch (currentFilter) {
                    case 'pending':
                        return task.status === 'pending';
                    case 'completed':
                        return task.status === 'completed';
                    case 'overdue':
                        return task.status === 'pending' && new Date(task.dueDate) < new Date();
                    default:
                        return true;
                }
            });
        }

        // Aplicar ordenamiento
        filteredTasks.sort((a, b) => {
            switch (currentSort) {
                case 'dueDate':
                    return new Date(a.dueDate) - new Date(b.dueDate);
                case 'subject':
                    return a.subject.localeCompare(b.subject);
                case 'priority':
                    const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                case 'status':
                    return a.status.localeCompare(b.status);
                default:
                    return 0;
            }
        });

        // Renderizar
        if (filteredTasks.length === 0) {
            tasksList.innerHTML = `
                <div class="no-tasks">
                    <i class="fas fa-tasks"></i>
                    <h3>No hay tareas</h3>
                    <p>No se encontraron tareas con los filtros aplicados</p>
                </div>
            `;
            return;
        }

        tasksList.innerHTML = filteredTasks.map(task => {
            const isOverdue = task.status === 'pending' && new Date(task.dueDate) < new Date();
            const statusClass = isOverdue ? 'overdue' : task.status;
            
            return `
                <div class="task-item ${task.priority} ${task.status}" data-task-id="${task.id}">
                    <div class="task-header">
                        <div>
                            <h3 class="task-title">${task.title}</h3>
                            <p class="task-subject">${task.subject}</p>
                        </div>
                        <span class="task-status ${statusClass}">
                            ${getStatusText(statusClass)}
                        </span>
                    </div>
                    <div class="task-meta">
                        <span class="task-due-date">
                            <i class="fas fa-calendar"></i>
                            ${formatDate(task.dueDate)}
                        </span>
                        <span class="task-priority ${task.priority}">
                            <i class="fas fa-flag"></i>
                            ${getPriorityText(task.priority)}
                        </span>
                    </div>
                </div>
            `;
        }).join('');

        // Agregar event listeners a las tareas
        document.querySelectorAll('.task-item').forEach(item => {
            item.addEventListener('click', () => {
                const taskId = parseInt(item.dataset.taskId);
                openTaskModal(taskId);
            });
        });
    }

    // Alternar vista
    function toggleView() {
        if (currentView === 'list') {
            tasksContainer.style.display = 'block';
            calendarContainer.style.display = 'none';
        } else {
            tasksContainer.style.display = 'none';
            calendarContainer.style.display = 'block';
            generateCalendar();
        }
    }

    // Generar calendario
    function generateCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        // Actualizar título
        const monthNames = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        document.getElementById('currentMonth').textContent = `${monthNames[month]} ${year}`;

        // Generar grid del calendario
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        const calendarGrid = document.getElementById('calendarGrid');
        calendarGrid.innerHTML = '';

        // Encabezados de días
        const dayHeaders = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        dayHeaders.forEach(day => {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day header';
            dayElement.textContent = day;
            calendarGrid.appendChild(dayElement);
        });

        // Días del calendario
        const currentDateObj = new Date();
        for (let i = 0; i < 42; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            if (date.getMonth() !== month) {
                dayElement.classList.add('other-month');
            }
            
            if (date.toDateString() === currentDateObj.toDateString()) {
                dayElement.classList.add('today');
            }
            
            dayElement.innerHTML = `<div>${date.getDate()}</div>`;
            
            // Agregar tareas del día
            const dayTasks = tasksData.filter(task => {
                const taskDate = new Date(task.dueDate);
                return taskDate.toDateString() === date.toDateString();
            });
            
            dayTasks.forEach(task => {
                const taskElement = document.createElement('div');
                taskElement.className = 'calendar-task';
                taskElement.textContent = task.title;
                taskElement.title = `${task.subject} - ${task.title}`;
                dayElement.appendChild(taskElement);
            });
            
            calendarGrid.appendChild(dayElement);
        }
    }

    // Abrir modal de tarea
    function openTaskModal(taskId) {
        const task = tasksData.find(t => t.id === taskId);
        if (!task) return;

        // Llenar información del modal
        document.getElementById('taskTitle').textContent = task.title;
        document.getElementById('taskSubject').textContent = task.subject;
        document.getElementById('taskTeacher').textContent = task.teacher;
        document.getElementById('taskDueDate').textContent = formatDate(task.dueDate);
        document.getElementById('taskPriority').textContent = getPriorityText(task.priority);
        document.getElementById('taskDescription').textContent = task.description;

        // Llenar requisitos
        const requirementsList = document.getElementById('taskRequirements');
        requirementsList.innerHTML = task.requirements.map(req => `<li>${req}</li>`).join('');

        // Llenar archivos adjuntos
        const attachmentsList = document.getElementById('taskAttachments');
        if (task.attachments.length > 0) {
            attachmentsList.innerHTML = task.attachments.map(att => `
                <div class="attachment-item">
                    <i class="${att.icon}"></i>
                    <span>${att.name}</span>
                    <button onclick="downloadFile('${att.name}')">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            `).join('');
        } else {
            attachmentsList.innerHTML = '<p>No hay archivos adjuntos</p>';
        }

        // Configurar botones
        document.getElementById('submitTask').onclick = () => {
            if (task.status === 'completed') {
                alert('Esta tarea ya ha sido entregada');
                return;
            }
            closeAllModals();
            openUploadModal(taskId);
        };

        document.getElementById('downloadResources').onclick = () => {
            alert('Descargando recursos de la tarea...');
        };

        // Mostrar modal
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // Abrir modal de subida
    function openUploadModal(taskId) {
        uploadModal.style.display = 'block';
        document.body.style.overflow = 'hidden';

        document.getElementById('confirmUpload').onclick = () => {
            const comment = document.getElementById('taskComment').value;
            const files = document.getElementById('taskFiles').files;
            
            // Simular entrega
            alert(`Tarea entregada exitosamente!\nComentario: ${comment || 'Sin comentarios'}\nArchivos: ${files.length}`);
            
            // Actualizar estado de la tarea
            const task = tasksData.find(t => t.id === taskId);
            if (task) {
                task.status = 'completed';
            }
            
            closeAllModals();
            renderTasks();
            updateSummaryCards();
        };

        document.getElementById('cancelUpload').onclick = closeAllModals;
    }

    // Configurar subida de archivos
    function setupFileUpload() {
        const fileUploadArea = document.getElementById('fileUploadArea');
        const fileInput = document.getElementById('taskFiles');
        const uploadedFiles = document.getElementById('uploadedFiles');

        fileUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileUploadArea.style.borderColor = '#667eea';
            fileUploadArea.style.backgroundColor = '#f8f9fa';
        });

        fileUploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            fileUploadArea.style.borderColor = '#ced4da';
            fileUploadArea.style.backgroundColor = 'transparent';
        });

        fileUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            fileUploadArea.style.borderColor = '#ced4da';
            fileUploadArea.style.backgroundColor = 'transparent';
            
            const files = e.dataTransfer.files;
            handleFiles(files);
        });

        fileInput.addEventListener('change', (e) => {
            handleFiles(e.target.files);
        });

        function handleFiles(files) {
            uploadedFiles.innerHTML = '';
            Array.from(files).forEach((file, index) => {
                const fileElement = document.createElement('div');
                fileElement.className = 'uploaded-file';
                fileElement.innerHTML = `
                    <div class="file-info">
                        <i class="fas fa-file"></i>
                        <span>${file.name}</span>
                        <small>(${(file.size / 1024 / 1024).toFixed(2)} MB)</small>
                    </div>
                    <i class="fas fa-times remove-file" onclick="removeFile(${index})"></i>
                `;
                uploadedFiles.appendChild(fileElement);
            });
        }

        window.removeFile = function(index) {
            const dt = new DataTransfer();
            const files = fileInput.files;
            
            for (let i = 0; i < files.length; i++) {
                if (i !== index) {
                    dt.items.add(files[i]);
                }
            }
            
            fileInput.files = dt.files;
            handleFiles(fileInput.files);
        };
    }

    // Cerrar modales
    function closeAllModals() {
        modal.style.display = 'none';
        uploadModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Actualizar tarjetas de resumen
    function updateSummaryCards() {
        const today = new Date();
        const urgent = tasksData.filter(t => 
            t.status === 'pending' && 
            new Date(t.dueDate).toDateString() === today.toDateString()
        ).length;
        
        const pending = tasksData.filter(t => t.status === 'pending').length;
        const completed = tasksData.filter(t => t.status === 'completed').length;
        
        document.getElementById('urgentCount').textContent = urgent;
        document.getElementById('pendingCount').textContent = pending;
        document.getElementById('completedCount').textContent = completed;
    }

    // Funciones auxiliares
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    function getStatusText(status) {
        switch (status) {
            case 'pending': return 'Pendiente';
            case 'completed': return 'Completada';
            case 'overdue': return 'Atrasada';
            default: return 'Pendiente';
        }
    }

    function getPriorityText(priority) {
        switch (priority) {
            case 'urgent': return 'Urgente';
            case 'high': return 'Alta';
            case 'medium': return 'Media';
            case 'low': return 'Baja';
            default: return 'Media';
        }
    }

    // Función global para descargar archivos
    window.downloadFile = function(filename) {
        alert(`Descargando archivo: ${filename}`);
    };

    // Agregar estilos para elementos sin tareas
    function addNoTasksStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .no-tasks {
                text-align: center;
                padding: 60px 20px;
                color: #7f8c8d;
            }
            
            .no-tasks i {
                font-size: 64px;
                margin-bottom: 20px;
                opacity: 0.5;
            }
            
            .no-tasks h3 {
                font-size: 24px;
                margin-bottom: 10px;
                color: #2c3e50;
            }
            
            .no-tasks p {
                font-size: 16px;
            }
        `;
        document.head.appendChild(style);
    }

    // Inicializar
    addNoTasksStyles();
    init();
});
