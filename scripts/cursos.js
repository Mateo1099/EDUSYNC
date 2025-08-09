// JavaScript para la página de cursos
document.addEventListener('DOMContentLoaded', function() {
    // Datos simulados de cursos
    const coursesData = [
        {
            id: 1,
            name: 'Matemáticas Avanzadas',
            teacher: 'Prof. Ana García',
            description: 'Curso completo de matemáticas que incluye álgebra, geometría y cálculo básico para estudiantes de secundaria.',
            schedule: 'Lun, Mié, Vie - 8:00 AM',
            status: 'active',
            progress: 75,
            grade: 8.5,
            image: 'assets/images/matematicas.jpg',
            modules: [
                { name: 'Álgebra Básica', completed: true },
                { name: 'Geometría Plana', completed: true },
                { name: 'Trigonometría', completed: false },
                { name: 'Cálculo Diferencial', completed: false }
            ],
            resources: [
                { name: 'Libro de Texto Digital', type: 'pdf', icon: 'fas fa-file-pdf' },
                { name: 'Videos Explicativos', type: 'video', icon: 'fas fa-play-circle' },
                { name: 'Ejercicios Prácticos', type: 'document', icon: 'fas fa-file-alt' }
            ]
        },
        {
            id: 2,
            name: 'Español y Literatura',
            teacher: 'Prof. Carlos Mendoza',
            description: 'Desarrollo de habilidades de lectura, escritura y análisis literario. Incluye gramática y redacción.',
            schedule: 'Mar, Jue - 9:00 AM',
            status: 'active',
            progress: 90,
            grade: 9.2,
            image: 'assets/images/espanol.jpg',
            modules: [
                { name: 'Gramática Española', completed: true },
                { name: 'Literatura Clásica', completed: true },
                { name: 'Redacción Avanzada', completed: true },
                { name: 'Análisis Textual', completed: false }
            ],
            resources: [
                { name: 'Antología Literaria', type: 'pdf', icon: 'fas fa-book' },
                { name: 'Guía de Redacción', type: 'document', icon: 'fas fa-file-alt' },
                { name: 'Audiolibros', type: 'audio', icon: 'fas fa-headphones' }
            ]
        },
        {
            id: 3,
            name: 'Ciencias Naturales',
            teacher: 'Prof. María López',
            description: 'Exploración del mundo natural a través de biología, química y física básica con experimentos prácticos.',
            schedule: 'Lun, Mié - 10:00 AM',
            status: 'active',
            progress: 60,
            grade: 8.8,
            image: 'assets/images/ciencias.jpg',
            modules: [
                { name: 'Biología Celular', completed: true },
                { name: 'Química Básica', completed: true },
                { name: 'Física Mecánica', completed: false },
                { name: 'Laboratorio Virtual', completed: false }
            ],
            resources: [
                { name: 'Manual de Laboratorio', type: 'pdf', icon: 'fas fa-flask' },
                { name: 'Simulaciones Interactivas', type: 'web', icon: 'fas fa-desktop' },
                { name: 'Videos de Experimentos', type: 'video', icon: 'fas fa-play-circle' }
            ]
        },
        {
            id: 4,
            name: 'Historia Universal',
            teacher: 'Prof. Roberto Sánchez',
            description: 'Recorrido por los eventos más importantes de la historia mundial desde la antigüedad hasta la época moderna.',
            schedule: 'Mar, Vie - 11:00 AM',
            status: 'active',
            progress: 45,
            grade: 8.0,
            image: 'assets/images/historia.jpg',
            modules: [
                { name: 'Civilizaciones Antiguas', completed: true },
                { name: 'Edad Media', completed: false },
                { name: 'Renacimiento', completed: false },
                { name: 'Era Moderna', completed: false }
            ],
            resources: [
                { name: 'Atlas Histórico', type: 'pdf', icon: 'fas fa-map' },
                { name: 'Documentales', type: 'video', icon: 'fas fa-film' },
                { name: 'Líneas de Tiempo', type: 'web', icon: 'fas fa-timeline' }
            ]
        },
        {
            id: 5,
            name: 'Inglés Intermedio',
            teacher: 'Prof. Jennifer Smith',
            description: 'Desarrollo de habilidades de comunicación en inglés: speaking, listening, reading y writing.',
            schedule: 'Lun, Mié, Vie - 2:00 PM',
            status: 'active',
            progress: 80,
            grade: 9.0,
            image: 'assets/images/ingles.jpg',
            modules: [
                { name: 'Grammar Fundamentals', completed: true },
                { name: 'Vocabulary Building', completed: true },
                { name: 'Conversation Practice', completed: true },
                { name: 'Writing Skills', completed: false }
            ],
            resources: [
                { name: 'English Workbook', type: 'pdf', icon: 'fas fa-book-open' },
                { name: 'Audio Lessons', type: 'audio', icon: 'fas fa-headphones' },
                { name: 'Interactive Exercises', type: 'web', icon: 'fas fa-laptop' }
            ]
        },
        {
            id: 6,
            name: 'Educación Física',
            teacher: 'Prof. Miguel Torres',
            description: 'Desarrollo físico y deportivo a través de ejercicios, deportes y actividades recreativas.',
            schedule: 'Mar, Jue - 3:00 PM',
            status: 'active',
            progress: 95,
            grade: 9.5,
            image: 'assets/images/educacion-fisica.jpg',
            modules: [
                { name: 'Acondicionamiento Físico', completed: true },
                { name: 'Deportes de Equipo', completed: true },
                { name: 'Atletismo', completed: true },
                { name: 'Deportes Individuales', completed: true }
            ],
            resources: [
                { name: 'Rutinas de Ejercicio', type: 'pdf', icon: 'fas fa-dumbbell' },
                { name: 'Videos de Técnica', type: 'video', icon: 'fas fa-play-circle' },
                { name: 'Plan Nutricional', type: 'document', icon: 'fas fa-apple-alt' }
            ]
        }
    ];

    // Referencias a elementos del DOM
    const coursesGrid = document.getElementById('coursesGrid');
    const searchInput = document.getElementById('searchCourses');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const modal = document.getElementById('courseModal');
    const closeModal = document.querySelector('.close-modal');

    // Variables para filtros
    let currentFilter = 'all';
    let currentSearch = '';

    // Inicializar página
    function init() {
        renderCourses(coursesData);
        setupEventListeners();
        updateSummaryCards();
    }

    // Configurar event listeners
    function setupEventListeners() {
        // Búsqueda
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value.toLowerCase();
            filterAndRenderCourses();
        });

        // Filtros
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterButtons.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                currentFilter = e.target.dataset.filter;
                filterAndRenderCourses();
            });
        });

        // Modal
        closeModal.addEventListener('click', closeModalHandler);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModalHandler();
        });

        // Escape key para cerrar modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                closeModalHandler();
            }
        });
    }

    // Filtrar y renderizar cursos
    function filterAndRenderCourses() {
        let filteredCourses = coursesData;

        // Aplicar filtro de estado
        if (currentFilter !== 'all') {
            filteredCourses = filteredCourses.filter(course => {
                switch (currentFilter) {
                    case 'active':
                        return course.status === 'active';
                    case 'completed':
                        return course.progress === 100;
                    case 'pending':
                        return course.progress < 50;
                    default:
                        return true;
                }
            });
        }

        // Aplicar filtro de búsqueda
        if (currentSearch) {
            filteredCourses = filteredCourses.filter(course =>
                course.name.toLowerCase().includes(currentSearch) ||
                course.teacher.toLowerCase().includes(currentSearch) ||
                course.description.toLowerCase().includes(currentSearch)
            );
        }

        renderCourses(filteredCourses);
    }

    // Renderizar cursos
    function renderCourses(courses) {
        if (courses.length === 0) {
            coursesGrid.innerHTML = `
                <div class="no-courses">
                    <i class="fas fa-search"></i>
                    <h3>No se encontraron cursos</h3>
                    <p>Intenta ajustar los filtros o términos de búsqueda</p>
                </div>
            `;
            return;
        }

        coursesGrid.innerHTML = courses.map(course => `
            <div class="course-card" data-course-id="${course.id}">
                <div class="course-image">
                    <img src="${course.image}" alt="${course.name}" onerror="this.src='assets/images/default-course.jpg'">
                    <span class="course-status ${course.status}">${getStatusText(course.status)}</span>
                </div>
                <div class="course-content">
                    <h3 class="course-title">${course.name}</h3>
                    <p class="course-teacher">
                        <i class="fas fa-user"></i>
                        ${course.teacher}
                    </p>
                    <p class="course-description">${course.description}</p>
                    <div class="course-progress">
                        <div class="course-progress-label">
                            <span>Progreso</span>
                            <span>${course.progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${course.progress}%"></div>
                        </div>
                    </div>
                    <div class="course-meta">
                        <span class="course-schedule">
                            <i class="fas fa-clock"></i>
                            ${course.schedule}
                        </span>
                        <span class="course-grade">${course.grade}</span>
                    </div>
                </div>
            </div>
        `).join('');

        // Agregar event listeners a las tarjetas
        document.querySelectorAll('.course-card').forEach(card => {
            card.addEventListener('click', () => {
                const courseId = parseInt(card.dataset.courseId);
                openCourseModal(courseId);
            });
        });
    }

    // Obtener texto del estado
    function getStatusText(status) {
        switch (status) {
            case 'active': return 'Activo';
            case 'completed': return 'Completado';
            case 'pending': return 'Pendiente';
            default: return 'Activo';
        }
    }

    // Abrir modal del curso
    function openCourseModal(courseId) {
        const course = coursesData.find(c => c.id === courseId);
        if (!course) return;

        // Llenar información del modal
        document.getElementById('modalCourseTitle').textContent = 'Detalles del Curso';
        document.getElementById('modalCourseName').textContent = course.name;
        document.getElementById('modalCourseTeacher').textContent = course.teacher;
        document.getElementById('modalCourseSchedule').textContent = course.schedule;
        document.getElementById('modalCourseDescription').textContent = course.description;
        document.getElementById('modalCourseImage').src = course.image;
        document.getElementById('modalProgressFill').style.width = course.progress + '%';
        document.getElementById('modalProgressText').textContent = course.progress + '%';

        // Llenar módulos
        const modulesList = document.getElementById('modalModulesList');
        modulesList.innerHTML = course.modules.map(module => `
            <div class="module-item">
                <i class="fas ${module.completed ? 'fa-check-circle' : 'fa-circle'}"></i>
                <span>${module.name}</span>
                ${module.completed ? '<span style="margin-left: auto; color: #28a745; font-size: 12px;">Completado</span>' : ''}
            </div>
        `).join('');

        // Llenar recursos
        const resourcesList = document.getElementById('modalResourcesList');
        resourcesList.innerHTML = course.resources.map(resource => `
            <div class="resource-item">
                <i class="${resource.icon}"></i>
                <span>${resource.name}</span>
                <span style="margin-left: auto; color: #667eea; font-size: 12px; text-transform: uppercase;">${resource.type}</span>
            </div>
        `).join('');

        // Configurar botones del modal
        document.getElementById('accessCourse').onclick = () => {
            alert(`Accediendo al curso: ${course.name}`);
            closeModalHandler();
        };

        document.getElementById('downloadMaterials').onclick = () => {
            alert(`Descargando materiales de: ${course.name}`);
        };

        // Mostrar modal
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // Cerrar modal
    function closeModalHandler() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Actualizar tarjetas de resumen
    function updateSummaryCards() {
        const activeCourses = coursesData.filter(c => c.status === 'active').length;
        const completedCourses = coursesData.filter(c => c.progress === 100).length;
        const totalHours = coursesData.length * 40; // Simulado
        const averageGrade = (coursesData.reduce((sum, c) => sum + c.grade, 0) / coursesData.length).toFixed(1);

        document.querySelector('.summary-card:nth-child(1) .summary-number').textContent = activeCourses;
        document.querySelector('.summary-card:nth-child(2) .summary-number').textContent = completedCourses;
        document.querySelector('.summary-card:nth-child(3) .summary-number').textContent = totalHours;
        document.querySelector('.summary-card:nth-child(4) .summary-number').textContent = averageGrade;
    }

    // Agregar estilos para elementos que no tienen cursos
    function addNoCoursesStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .no-courses {
                grid-column: 1 / -1;
                text-align: center;
                padding: 60px 20px;
                color: #7f8c8d;
            }
            
            .no-courses i {
                font-size: 64px;
                margin-bottom: 20px;
                opacity: 0.5;
            }
            
            .no-courses h3 {
                font-size: 24px;
                margin-bottom: 10px;
                color: #2c3e50;
            }
            
            .no-courses p {
                font-size: 16px;
            }
        `;
        document.head.appendChild(style);
    }

    // Inicializar
    addNoCoursesStyles();
    init();
});
