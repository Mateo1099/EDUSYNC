// JavaScript para la página de error 404
document.addEventListener('DOMContentLoaded', function() {
    // Referencias a elementos del DOM
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const suggestionTags = document.querySelectorAll('.suggestion-tag');
    const reportBtn = document.getElementById('reportBtn');
    const reportModal = document.getElementById('reportModal');
    const closeModal = document.querySelector('.close-modal');
    const submitReport = document.getElementById('submitReport');
    const cancelReport = document.getElementById('cancelReport');
    const currentUrlInput = document.getElementById('currentUrl');

    // Inicializar página
    function init() {
        setupEventListeners();
        setCurrentUrl();
        animateFloatingIcons();
        trackPageVisit();
    }

    // Configurar event listeners
    function setupEventListeners() {
        // Búsqueda
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });

        // Sugerencias de búsqueda
        suggestionTags.forEach(tag => {
            tag.addEventListener('click', (e) => {
                const searchTerm = e.target.dataset.search;
                searchInput.value = searchTerm;
                performSearch();
            });
        });

        // Modal de reporte
        reportBtn.addEventListener('click', openReportModal);
        closeModal.addEventListener('click', closeReportModal);
        cancelReport.addEventListener('click', closeReportModal);
        submitReport.addEventListener('click', submitProblemReport);

        // Cerrar modal al hacer clic fuera
        reportModal.addEventListener('click', (e) => {
            if (e.target === reportModal) {
                closeReportModal();
            }
        });

        // Escape key para cerrar modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && reportModal.style.display === 'block') {
                closeReportModal();
            }
        });

        // Animaciones al hacer scroll
        window.addEventListener('scroll', handleScrollAnimations);
    }

    // Realizar búsqueda
    function performSearch() {
        const query = searchInput.value.trim().toLowerCase();
        if (!query) {
            alert('Por favor ingresa un término de búsqueda');
            return;
        }

        // Mapeo de términos de búsqueda a páginas
        const searchMap = {
            'matemáticas': 'cursos.html',
            'matematicas': 'cursos.html',
            'tareas': 'tareas.html',
            'tareas pendientes': 'tareas.html',
            'calificaciones': 'calificaciones.html',
            'notas': 'calificaciones.html',
            'horarios': 'horarios.html',
            'horario': 'horarios.html',
            'profesores': 'mensajes.html',
            'maestros': 'mensajes.html',
            'mensajes': 'mensajes.html',
            'chat': 'mensajes.html',
            'perfil': 'perfil.html',
            'mi perfil': 'perfil.html',
            'configuración': 'configuraciondeEduSync.html',
            'configuracion': 'configuraciondeEduSync.html',
            'biblioteca': 'biblioteca.html',
            'libros': 'biblioteca.html',
            'cursos': 'cursos.html',
            'materias': 'cursos.html',
            'dashboard': 'DashboardAlumnos.html',
            'inicio': 'DashboardAlumnos.html',
            'login': 'login.html',
            'iniciar sesión': 'login.html',
            'registro': 'formulario de registro.html',
            'registrarse': 'formulario de registro.html'
        };

        // Buscar coincidencias
        let foundPage = null;
        for (const [term, page] of Object.entries(searchMap)) {
            if (query.includes(term)) {
                foundPage = page;
                break;
            }
        }

        if (foundPage) {
            // Mostrar mensaje de redirección
            showSearchResult(`Redirigiendo a ${query}...`);
            setTimeout(() => {
                window.location.href = foundPage;
            }, 1500);
        } else {
            // No se encontró, mostrar sugerencias
            showSearchResult(`No se encontraron resultados para "${query}". ¿Quizás buscabas alguna de estas opciones?`);
            highlightSuggestions(query);
        }
    }

    // Mostrar resultado de búsqueda
    function showSearchResult(message) {
        // Crear elemento de resultado
        const resultDiv = document.createElement('div');
        resultDiv.className = 'search-result';
        resultDiv.innerHTML = `
            <div class="result-message">
                <i class="fas fa-info-circle"></i>
                <span>${message}</span>
            </div>
        `;

        // Agregar estilos
        resultDiv.style.cssText = `
            background: #e3f2fd;
            border: 1px solid #2196f3;
            border-radius: 8px;
            padding: 15px;
            margin-top: 15px;
            animation: slideDown 0.3s ease;
        `;

        // Insertar después del contenedor de búsqueda
        const searchSection = document.querySelector('.search-section');
        const existingResult = searchSection.querySelector('.search-result');
        if (existingResult) {
            existingResult.remove();
        }
        searchSection.appendChild(resultDiv);

        // Remover después de 5 segundos
        setTimeout(() => {
            if (resultDiv.parentNode) {
                resultDiv.remove();
            }
        }, 5000);
    }

    // Resaltar sugerencias relacionadas
    function highlightSuggestions(query) {
        suggestionTags.forEach(tag => {
            const tagText = tag.dataset.search.toLowerCase();
            if (tagText.includes(query) || query.includes(tagText)) {
                tag.style.background = '#fff3cd';
                tag.style.borderColor = '#ffc107';
                tag.style.color = '#856404';
                
                // Remover resaltado después de 3 segundos
                setTimeout(() => {
                    tag.style.background = '';
                    tag.style.borderColor = '';
                    tag.style.color = '';
                }, 3000);
            }
        });
    }

    // Establecer URL actual
    function setCurrentUrl() {
        if (currentUrlInput) {
            currentUrlInput.value = window.location.href;
        }
    }

    // Abrir modal de reporte
    function openReportModal() {
        reportModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Enfocar en el primer campo
        setTimeout(() => {
            document.getElementById('problemType').focus();
        }, 100);
    }

    // Cerrar modal de reporte
    function closeReportModal() {
        reportModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Limpiar formulario
        document.getElementById('reportForm').reset();
    }

    // Enviar reporte de problema
    function submitProblemReport() {
        const problemType = document.getElementById('problemType').value;
        const description = document.getElementById('problemDescription').value;
        const email = document.getElementById('userEmail').value;

        // Validar campos requeridos
        if (!problemType || !description) {
            alert('Por favor completa todos los campos requeridos');
            return;
        }

        // Simular envío del reporte
        const reportData = {
            type: problemType,
            description: description,
            url: window.location.href,
            email: email || 'Anónimo',
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };

        // Mostrar mensaje de confirmación
        showReportConfirmation();
        
        // Cerrar modal
        setTimeout(() => {
            closeReportModal();
        }, 2000);

        // En un sistema real, aquí se enviaría el reporte al servidor
        console.log('Reporte enviado:', reportData);
    }

    // Mostrar confirmación de reporte
    function showReportConfirmation() {
        const confirmation = document.createElement('div');
        confirmation.className = 'report-confirmation';
        confirmation.innerHTML = `
            <div class="confirmation-content">
                <i class="fas fa-check-circle"></i>
                <h3>¡Reporte enviado!</h3>
                <p>Gracias por ayudarnos a mejorar EduSync</p>
            </div>
        `;

        confirmation.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #d4edda;
            border: 1px solid #c3e6cb;
            border-radius: 8px;
            padding: 20px;
            z-index: 2000;
            animation: slideInRight 0.3s ease;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        `;

        document.body.appendChild(confirmation);

        // Remover después de 4 segundos
        setTimeout(() => {
            confirmation.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (confirmation.parentNode) {
                    confirmation.remove();
                }
            }, 300);
        }, 4000);
    }

    // Animar iconos flotantes
    function animateFloatingIcons() {
        const icons = document.querySelectorAll('.floating-icon');
        icons.forEach((icon, index) => {
            // Agregar movimiento aleatorio adicional
            setInterval(() => {
                const randomX = Math.random() * 20 - 10;
                const randomY = Math.random() * 20 - 10;
                icon.style.transform += ` translate(${randomX}px, ${randomY}px)`;
            }, 3000 + index * 500);
        });
    }

    // Manejar animaciones al hacer scroll
    function handleScrollAnimations() {
        const elements = document.querySelectorAll('.suggestion-card, .quick-link');
        elements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
            
            if (isVisible) {
                element.style.animation = 'fadeInUp 0.6s ease forwards';
            }
        });
    }

    // Rastrear visita a la página 404
    function trackPageVisit() {
        const visitData = {
            page: '404',
            referrer: document.referrer || 'Direct',
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };

        // En un sistema real, esto se enviaría a analytics
        console.log('Visita 404 registrada:', visitData);
    }

    // Funciones globales para enlaces del footer
    window.showPrivacyPolicy = function() {
        alert('Política de Privacidad\n\nEn EduSync respetamos tu privacidad y protegemos tus datos personales según las mejores prácticas de seguridad.');
    };

    window.showTerms = function() {
        alert('Términos de Uso\n\nAl usar EduSync, aceptas cumplir con nuestros términos de servicio y políticas de uso responsable.');
    };

    window.showHelp = function() {
        alert('Centro de Ayuda\n\nPara obtener ayuda adicional, contacta a:\n- Email: soporte@edusync.edu\n- Teléfono: +52 (55) 1234-5678');
    };

    // Agregar estilos dinámicos
    function addDynamicStyles() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideDown {
                from {
                    opacity: 0;
                    transform: translateY(-20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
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
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .confirmation-content {
                text-align: center;
            }
            
            .confirmation-content i {
                color: #28a745;
                font-size: 2rem;
                margin-bottom: 10px;
            }
            
            .confirmation-content h3 {
                color: #155724;
                margin-bottom: 5px;
            }
            
            .confirmation-content p {
                color: #155724;
                margin: 0;
                font-size: 0.9rem;
            }
            
            .result-message {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .result-message i {
                color: #2196f3;
                font-size: 1.2rem;
            }
        `;
        document.head.appendChild(style);
    }

    // Función para manejar errores de imágenes
    function handleImageErrors() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            img.addEventListener('error', function() {
                this.style.display = 'none';
                // Mostrar texto alternativo si la imagen no carga
                const altText = this.alt;
                if (altText) {
                    const textElement = document.createElement('div');
                    textElement.textContent = altText;
                    textElement.style.cssText = `
                        color: #667eea;
                        font-weight: 600;
                        font-size: 1.5rem;
                        text-align: center;
                        padding: 10px;
                    `;
                    this.parentNode.insertBefore(textElement, this);
                }
            });
        });
    }

    // Inicializar página
    addDynamicStyles();
    handleImageErrors();
    init();
});
