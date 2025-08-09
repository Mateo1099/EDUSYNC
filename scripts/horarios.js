// JavaScript para la página de horarios
document.addEventListener('DOMContentLoaded', function() {
    // Referencias a elementos del DOM
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');
    const viewType = document.getElementById('viewType');
    const scheduleGrid = document.getElementById('scheduleGrid');
    const dailyView = document.getElementById('dailyView');
    const semesterFilter = document.getElementById('semesterFilter');
    const courseFilter = document.getElementById('courseFilter');
    const prevWeek = document.getElementById('prevWeek');
    const nextWeek = document.getElementById('nextWeek');
    const currentWeek = document.getElementById('currentWeek');
    const exportScheduleBtn = document.getElementById('exportScheduleBtn');
    const printScheduleBtn = document.getElementById('printScheduleBtn');

    // Variables globales
    let currentWeekOffset = 0;
    let currentDate = new Date();
    let scheduleData = [];
    let reminders = [];

    // Datos de ejemplo para el horario
    const sampleScheduleData = {
        'lunes': [
            { time: '08:00-09:30', subject: 'Matemáticas', teacher: 'Prof. García', room: 'Aula 101', type: 'matematicas' },
            { time: '09:45-11:15', subject: 'Ciencias', teacher: 'Prof. López', room: 'Lab 1', type: 'ciencias' },
            { time: '11:30-13:00', subject: 'Historia', teacher: 'Prof. Martínez', room: 'Aula 203', type: 'historia' },
            { time: '14:00-15:30', subject: 'Literatura', teacher: 'Prof. Rodríguez', room: 'Aula 105', type: 'literatura' }
        ],
        'martes': [
            { time: '08:00-09:30', subject: 'Ciencias', teacher: 'Prof. López', room: 'Lab 1', type: 'ciencias' },
            { time: '09:45-11:15', subject: 'Matemáticas', teacher: 'Prof. García', room: 'Aula 101', type: 'matematicas' },
            { time: '11:30-13:00', subject: 'Ed. Física', teacher: 'Prof. Sánchez', room: 'Gimnasio', type: 'educacion-fisica' },
            { time: '14:00-15:30', subject: 'Arte', teacher: 'Prof. Morales', room: 'Taller', type: 'arte' }
        ],
        'miercoles': [
            { time: '08:00-09:30', subject: 'Literatura', teacher: 'Prof. Rodríguez', room: 'Aula 105', type: 'literatura' },
            { time: '09:45-11:15', subject: 'Historia', teacher: 'Prof. Martínez', room: 'Aula 203', type: 'historia' },
            { time: '11:30-13:00', subject: 'Matemáticas', teacher: 'Prof. García', room: 'Aula 101', type: 'matematicas' },
            { time: '14:00-15:30', subject: 'Ciencias', teacher: 'Prof. López', room: 'Lab 1', type: 'ciencias' }
        ],
        'jueves': [
            { time: '08:00-09:30', subject: 'Arte', teacher: 'Prof. Morales', room: 'Taller', type: 'arte' },
            { time: '09:45-11:15', subject: 'Ed. Física', teacher: 'Prof. Sánchez', room: 'Gimnasio', type: 'educacion-fisica' },
            { time: '11:30-13:00', subject: 'Literatura', teacher: 'Prof. Rodríguez', room: 'Aula 105', type: 'literatura' },
            { time: '14:00-15:30', subject: 'Historia', teacher: 'Prof. Martínez', room: 'Aula 203', type: 'historia' }
        ],
        'viernes': [
            { time: '08:00-09:30', subject: 'Matemáticas', teacher: 'Prof. García', room: 'Aula 101', type: 'matematicas' },
            { time: '09:45-11:15', subject: 'Ciencias', teacher: 'Prof. López', room: 'Lab 1', type: 'ciencias' },
            { time: '11:30-13:00', subject: 'Arte', teacher: 'Prof. Morales', room: 'Taller', type: 'arte' },
            { time: '14:00-15:30', subject: 'Ed. Física', teacher: 'Prof. Sánchez', room: 'Gimnasio', type: 'educacion-fisica' }
        ]
    };

    // Horarios de tiempo
    const timeSlots = [
        '08:00-09:30',
        '09:45-11:15',
        '11:30-13:00',
        '14:00-15:30'
    ];

    // Días de la semana
    const weekDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    const weekDaysKeys = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'];

    // Inicializar página
    function init() {
        setupEventListeners();
        loadScheduleData();
        renderWeeklySchedule();
        updateWeekDisplay();
        loadUpcomingClasses();
        loadReminders();
        updateSummaryCards();
    }

    // Configurar event listeners
    function setupEventListeners() {
        // Toggle sidebar
        sidebarToggle.addEventListener('click', toggleSidebar);

        // Cambio de vista
        viewType.addEventListener('change', handleViewChange);

        // Filtros
        semesterFilter.addEventListener('change', handleFilterChange);
        courseFilter.addEventListener('change', handleFilterChange);

        // Navegación de semana
        prevWeek.addEventListener('click', () => navigateWeek(-1));
        nextWeek.addEventListener('click', () => navigateWeek(1));

        // Botones de acción
        exportScheduleBtn.addEventListener('click', exportSchedule);
        printScheduleBtn.addEventListener('click', printSchedule);

        // Modal de recordatorios
        const addReminderBtn = document.getElementById('addReminderBtn');
        const saveReminderBtn = document.getElementById('saveReminderBtn');
        
        if (addReminderBtn) {
            addReminderBtn.addEventListener('click', openAddReminderModal);
        }
        
        if (saveReminderBtn) {
            saveReminderBtn.addEventListener('click', saveReminder);
        }

        // Responsive sidebar
        window.addEventListener('resize', handleResize);
    }

    // Toggle sidebar
    function toggleSidebar() {
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('expanded');
    }

    // Manejar cambio de vista
    function handleViewChange() {
        const view = viewType.value;
        
        if (view === 'semanal') {
            scheduleGrid.parentElement.style.display = 'block';
            dailyView.style.display = 'none';
            renderWeeklySchedule();
        } else if (view === 'diaria') {
            scheduleGrid.parentElement.style.display = 'none';
            dailyView.style.display = 'block';
            renderDailySchedule();
        } else if (view === 'mensual') {
            // Implementar vista mensual si es necesario
            alert('Vista mensual en desarrollo');
        }
    }

    // Manejar cambios de filtro
    function handleFilterChange() {
        loadScheduleData();
        if (viewType.value === 'semanal') {
            renderWeeklySchedule();
        } else if (viewType.value === 'diaria') {
            renderDailySchedule();
        }
        updateSummaryCards();
    }

    // Cargar datos del horario
    function loadScheduleData() {
        // En un sistema real, esto vendría del servidor
        scheduleData = sampleScheduleData;
        
        // Aplicar filtros
        const selectedCourse = courseFilter.value;
        if (selectedCourse !== 'todos') {
            // Filtrar por curso específico
            const filteredData = {};
            for (const day in scheduleData) {
                filteredData[day] = scheduleData[day].filter(class_ => 
                    class_.subject.toLowerCase().includes(selectedCourse)
                );
            }
            scheduleData = filteredData;
        }
    }

    // Renderizar horario semanal
    function renderWeeklySchedule() {
        scheduleGrid.innerHTML = '';

        // Header con días
        scheduleGrid.appendChild(createCell('', 'header'));
        weekDays.forEach(day => {
            scheduleGrid.appendChild(createCell(day, 'header'));
        });

        // Filas de horarios
        timeSlots.forEach(timeSlot => {
            // Celda de tiempo
            scheduleGrid.appendChild(createCell(timeSlot, 'time'));

            // Celdas de clases para cada día
            weekDaysKeys.forEach(dayKey => {
                const classForSlot = findClassForTimeSlot(dayKey, timeSlot);
                const cell = createClassCell(classForSlot, timeSlot, dayKey);
                scheduleGrid.appendChild(cell);
            });
        });
    }

    // Crear celda del horario
    function createCell(content, type) {
        const cell = document.createElement('div');
        cell.className = `schedule-cell ${type}`;
        cell.textContent = content;
        return cell;
    }

    // Crear celda de clase
    function createClassCell(classData, timeSlot, day) {
        const cell = document.createElement('div');
        cell.className = 'schedule-cell';

        if (classData) {
            cell.classList.add('class', classData.type);
            cell.innerHTML = `
                <div class="class-info">
                    <div class="class-subject">${classData.subject}</div>
                    <div class="class-teacher">${classData.teacher}</div>
                    <div class="class-room">${classData.room}</div>
                </div>
            `;
            cell.addEventListener('click', () => showClassDetails(classData));
            cell.style.cursor = 'pointer';
        }

        return cell;
    }

    // Encontrar clase para slot de tiempo
    function findClassForTimeSlot(day, timeSlot) {
        if (!scheduleData[day]) return null;
        return scheduleData[day].find(class_ => class_.time === timeSlot);
    }

    // Renderizar horario diario
    function renderDailySchedule() {
        const today = new Date();
        const dayNames = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
        const currentDayKey = dayNames[today.getDay()];
        
        // Actualizar fecha
        const dailyDate = document.getElementById('dailyDate');
        dailyDate.textContent = formatDate(today);

        // Obtener clases del día
        const dailyClasses = scheduleData[currentDayKey] || [];
        
        const dailySchedule = document.getElementById('dailySchedule');
        dailySchedule.innerHTML = '';

        if (dailyClasses.length === 0) {
            dailySchedule.innerHTML = '<p class="text-center text-muted">No hay clases programadas para hoy</p>';
            return;
        }

        dailyClasses.forEach(classData => {
            const classElement = createDailyClassElement(classData);
            dailySchedule.appendChild(classElement);
        });
    }

    // Crear elemento de clase diaria
    function createDailyClassElement(classData) {
        const element = document.createElement('div');
        element.className = `daily-class ${classData.type}`;
        element.innerHTML = `
            <div class="daily-class-time">${classData.time}</div>
            <div class="daily-class-content">
                <div class="daily-class-subject">${classData.subject}</div>
                <div class="daily-class-details">
                    <span><i class="fas fa-user"></i> ${classData.teacher}</span>
                    <span><i class="fas fa-map-marker-alt"></i> ${classData.room}</span>
                </div>
            </div>
        `;
        
        element.addEventListener('click', () => showClassDetails(classData));
        return element;
    }

    // Mostrar detalles de clase
    function showClassDetails(classData) {
        // Llenar modal con datos
        document.getElementById('modalSubject').textContent = classData.subject;
        document.getElementById('modalTeacher').textContent = classData.teacher;
        document.getElementById('modalRoom').textContent = classData.room;
        document.getElementById('modalTime').textContent = classData.time;
        document.getElementById('modalDuration').textContent = '90 minutos';
        document.getElementById('modalType').textContent = 'Clase Regular';
        
        // Descripción y materiales de ejemplo
        const descriptions = {
            'Matemáticas': 'Álgebra lineal y sistemas de ecuaciones',
            'Ciencias': 'Experimentos de química orgánica',
            'Historia': 'La Revolución Industrial y sus consecuencias',
            'Literatura': 'Análisis de obras del Siglo de Oro',
            'Ed. Física': 'Entrenamiento cardiovascular y deportes',
            'Arte': 'Técnicas de pintura al óleo'
        };
        
        const materials = {
            'Matemáticas': ['Calculadora científica', 'Libro de texto', 'Cuaderno de ejercicios'],
            'Ciencias': ['Bata de laboratorio', 'Gafas de seguridad', 'Cuaderno de prácticas'],
            'Historia': ['Libro de texto', 'Atlas histórico', 'Cuaderno de apuntes'],
            'Literatura': ['Antología literaria', 'Diccionario', 'Cuaderno de análisis'],
            'Ed. Física': ['Ropa deportiva', 'Zapatillas', 'Botella de agua'],
            'Arte': ['Pinceles', 'Óleos', 'Lienzo', 'Paleta']
        };

        document.getElementById('modalDescription').textContent = descriptions[classData.subject] || 'Clase regular de la materia';
        
        const materialsList = document.getElementById('modalMaterials');
        materialsList.innerHTML = '';
        (materials[classData.subject] || []).forEach(material => {
            const li = document.createElement('li');
            li.textContent = material;
            materialsList.appendChild(li);
        });

        // Mostrar modal
        const modal = new bootstrap.Modal(document.getElementById('classDetailsModal'));
        modal.show();
    }

    // Navegar semana
    function navigateWeek(direction) {
        currentWeekOffset += direction;
        updateWeekDisplay();
        renderWeeklySchedule();
    }

    // Actualizar display de semana
    function updateWeekDisplay() {
        const baseDate = new Date();
        baseDate.setDate(baseDate.getDate() + (currentWeekOffset * 7));
        
        const startOfWeek = new Date(baseDate);
        startOfWeek.setDate(baseDate.getDate() - baseDate.getDay() + 1); // Lunes
        
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 4); // Viernes
        
        const startStr = formatDateShort(startOfWeek);
        const endStr = formatDateShort(endOfWeek);
        
        currentWeek.textContent = `Semana del ${startStr} - ${endStr}`;
    }

    // Cargar próximas clases
    function loadUpcomingClasses() {
        const now = new Date();
        const upcomingClasses = [];
        
        // Obtener clases de hoy y mañana
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const dayNames = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
        const todayKey = dayNames[today.getDay()];
        const tomorrowKey = dayNames[tomorrow.getDay()];
        
        // Clases de hoy
        if (scheduleData[todayKey]) {
            scheduleData[todayKey].forEach(classData => {
                const classTime = parseTime(classData.time.split('-')[0]);
                if (classTime > now) {
                    upcomingClasses.push({
                        ...classData,
                        day: 'Hoy',
                        timeOnly: classData.time.split('-')[0]
                    });
                }
            });
        }
        
        // Clases de mañana
        if (scheduleData[tomorrowKey]) {
            scheduleData[tomorrowKey].forEach(classData => {
                upcomingClasses.push({
                    ...classData,
                    day: 'Mañana',
                    timeOnly: classData.time.split('-')[0]
                });
            });
        }

        renderUpcomingClasses(upcomingClasses.slice(0, 5));
    }

    // Renderizar próximas clases
    function renderUpcomingClasses(classes) {
        const container = document.getElementById('upcomingClassesList');
        container.innerHTML = '';

        if (classes.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay clases próximas</p>';
            return;
        }

        classes.forEach(classData => {
            const element = document.createElement('div');
            element.className = 'upcoming-class';
            element.innerHTML = `
                <div class="upcoming-class-time">${classData.timeOnly}</div>
                <div class="upcoming-class-info">
                    <div class="upcoming-class-subject">${classData.subject}</div>
                    <div class="upcoming-class-details">
                        ${classData.day} • ${classData.teacher} • ${classData.room}
                    </div>
                </div>
            `;
            container.appendChild(element);
        });
    }

    // Cargar recordatorios
    function loadReminders() {
        // Datos de ejemplo
        reminders = [
            {
                id: 1,
                title: 'Examen de Matemáticas',
                date: '2024-11-25',
                time: '08:00',
                type: 'examen',
                description: 'Examen final de álgebra lineal'
            },
            {
                id: 2,
                title: 'Entrega de ensayo',
                date: '2024-11-22',
                time: '14:00',
                type: 'tarea',
                description: 'Ensayo sobre la Revolución Industrial'
            },
            {
                id: 3,
                title: 'Presentación de proyecto',
                date: '2024-11-28',
                time: '10:00',
                type: 'proyecto',
                description: 'Presentación del proyecto de ciencias'
            }
        ];

        renderReminders();
    }

    // Renderizar recordatorios
    function renderReminders() {
        const container = document.getElementById('remindersList');
        container.innerHTML = '';

        if (reminders.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay recordatorios</p>';
            return;
        }

        reminders.forEach(reminder => {
            const element = document.createElement('div');
            element.className = 'reminder-item';
            
            const iconMap = {
                'examen': 'fa-graduation-cap',
                'tarea': 'fa-tasks',
                'proyecto': 'fa-project-diagram',
                'evento': 'fa-calendar-check',
                'otro': 'fa-bell'
            };

            element.innerHTML = `
                <div class="reminder-icon">
                    <i class="fas ${iconMap[reminder.type] || 'fa-bell'}"></i>
                </div>
                <div class="reminder-content">
                    <div class="reminder-title">${reminder.title}</div>
                    <div class="reminder-details">
                        ${formatDate(new Date(reminder.date))} a las ${reminder.time}
                    </div>
                </div>
                <div class="reminder-actions">
                    <button class="btn-edit" onclick="editReminder(${reminder.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete" onclick="deleteReminder(${reminder.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            container.appendChild(element);
        });
    }

    // Abrir modal de agregar recordatorio
    function openAddReminderModal() {
        const modal = new bootstrap.Modal(document.getElementById('addReminderModal'));
        modal.show();
    }

    // Guardar recordatorio
    function saveReminder() {
        const title = document.getElementById('reminderTitle').value;
        const date = document.getElementById('reminderDate').value;
        const time = document.getElementById('reminderTime').value;
        const type = document.getElementById('reminderType').value;
        const description = document.getElementById('reminderDescription').value;

        if (!title || !date || !time || !type) {
            alert('Por favor completa todos los campos requeridos');
            return;
        }

        const newReminder = {
            id: Date.now(),
            title,
            date,
            time,
            type,
            description
        };

        reminders.push(newReminder);
        renderReminders();

        // Cerrar modal y limpiar formulario
        const modal = bootstrap.Modal.getInstance(document.getElementById('addReminderModal'));
        modal.hide();
        document.getElementById('reminderForm').reset();

        // Mostrar confirmación
        showNotification('Recordatorio agregado exitosamente', 'success');
    }

    // Actualizar tarjetas de resumen
    function updateSummaryCards() {
        let totalHours = 0;
        let subjects = new Set();
        let teachers = new Set();
        let rooms = new Set();

        Object.values(scheduleData).forEach(dayClasses => {
            dayClasses.forEach(classData => {
                totalHours += 1.5; // Cada clase dura 1.5 horas
                subjects.add(classData.subject);
                teachers.add(classData.teacher);
                rooms.add(classData.room);
            });
        });

        document.getElementById('totalHours').textContent = totalHours;
        document.getElementById('totalSubjects').textContent = subjects.size;
        document.getElementById('totalTeachers').textContent = teachers.size;
        document.getElementById('totalRooms').textContent = rooms.size;
    }

    // Exportar horario
    function exportSchedule() {
        const format = prompt('Selecciona el formato de exportación:\n1. PDF\n2. Excel\n3. Imagen\n\nIngresa el número:');
        
        switch(format) {
            case '1':
                exportToPDF();
                break;
            case '2':
                exportToExcel();
                break;
            case '3':
                exportToImage();
                break;
            default:
                alert('Formato no válido');
        }
    }

    // Exportar a PDF (simulado)
    function exportToPDF() {
        showNotification('Exportando a PDF...', 'info');
        setTimeout(() => {
            showNotification('Horario exportado a PDF exitosamente', 'success');
        }, 2000);
    }

    // Exportar a Excel (simulado)
    function exportToExcel() {
        showNotification('Exportando a Excel...', 'info');
        setTimeout(() => {
            showNotification('Horario exportado a Excel exitosamente', 'success');
        }, 2000);
    }

    // Exportar a imagen (simulado)
    function exportToImage() {
        showNotification('Exportando a imagen...', 'info');
        setTimeout(() => {
            showNotification('Horario exportado como imagen exitosamente', 'success');
        }, 2000);
    }

    // Imprimir horario
    function printSchedule() {
        window.print();
    }

    // Funciones auxiliares
    function parseTime(timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date;
    }

    function formatDate(date) {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return date.toLocaleDateString('es-ES', options);
    }

    function formatDateShort(date) {
        return date.toLocaleDateString('es-ES', { 
            day: '2-digit', 
            month: '2-digit' 
        });
    }

    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} notification`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 2000;
            min-width: 300px;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }

    function handleResize() {
        if (window.innerWidth <= 768) {
            sidebar.classList.add('collapsed');
            mainContent.classList.add('expanded');
        } else {
            sidebar.classList.remove('collapsed');
            mainContent.classList.remove('expanded');
        }
    }

    // Funciones globales para botones
    window.editReminder = function(id) {
        const reminder = reminders.find(r => r.id === id);
        if (reminder) {
            // Llenar formulario con datos existentes
            document.getElementById('reminderTitle').value = reminder.title;
            document.getElementById('reminderDate').value = reminder.date;
            document.getElementById('reminderTime').value = reminder.time;
            document.getElementById('reminderType').value = reminder.type;
            document.getElementById('reminderDescription').value = reminder.description;
            
            // Cambiar función del botón guardar
            const saveBtn = document.getElementById('saveReminderBtn');
            saveBtn.onclick = () => updateReminder(id);
            
            openAddReminderModal();
        }
    };

    window.deleteReminder = function(id) {
        if (confirm('¿Estás seguro de que quieres eliminar este recordatorio?')) {
            reminders = reminders.filter(r => r.id !== id);
            renderReminders();
            showNotification('Recordatorio eliminado', 'success');
        }
    };

    function updateReminder(id) {
        const title = document.getElementById('reminderTitle').value;
        const date = document.getElementById('reminderDate').value;
        const time = document.getElementById('reminderTime').value;
        const type = document.getElementById('reminderType').value;
        const description = document.getElementById('reminderDescription').value;

        if (!title || !date || !time || !type) {
            alert('Por favor completa todos los campos requeridos');
            return;
        }

        const reminderIndex = reminders.findIndex(r => r.id === id);
        if (reminderIndex !== -1) {
            reminders[reminderIndex] = {
                id,
                title,
                date,
                time,
                type,
                description
            };
            
            renderReminders();
            
            // Cerrar modal y limpiar formulario
            const modal = bootstrap.Modal.getInstance(document.getElementById('addReminderModal'));
            modal.hide();
            document.getElementById('reminderForm').reset();
            
            // Restaurar función original del botón
            document.getElementById('saveReminderBtn').onclick = saveReminder;
            
            showNotification('Recordatorio actualizado exitosamente', 'success');
        }
    }

    // Agregar estilos dinámicos
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                opacity: 0;
                transform: translateX(100px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        @keyframes slideOutRight {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(100px);
            }
        }
        
        .notification {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            border-radius: 8px;
        }
    `;
    document.head.appendChild(style);

    // Inicializar página
    init();
});
