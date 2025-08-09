// JavaScript para la página de calificaciones
document.addEventListener('DOMContentLoaded', function() {
    // Datos simulados de calificaciones
    const gradesData = [
        {
            materia: 'Matemáticas',
            evaluacion: 'Examen Parcial 1',
            fecha: '2024-03-15',
            calificacion: 6.5,
            peso: '30%',
            estado: 'Aprobado',
            comentarios: 'Necesita mejorar en álgebra'
        },
        {
            materia: 'Español',
            evaluacion: 'Ensayo Literario',
            fecha: '2024-03-18',
            calificacion: 9.0,
            peso: '25%',
            estado: 'Excelente',
            comentarios: 'Muy buen análisis textual'
        },
        {
            materia: 'Ciencias',
            evaluacion: 'Laboratorio 1',
            fecha: '2024-03-20',
            calificacion: 8.5,
            peso: '20%',
            estado: 'Muy Bueno',
            comentarios: 'Excelente trabajo en equipo'
        },
        {
            materia: 'Historia',
            evaluacion: 'Proyecto Final',
            fecha: '2024-03-22',
            calificacion: 8.8,
            peso: '40%',
            estado: 'Muy Bueno',
            comentarios: 'Investigación muy completa'
        },
        {
            materia: 'Inglés',
            evaluacion: 'Speaking Test',
            fecha: '2024-03-25',
            calificacion: 9.2,
            peso: '35%',
            estado: 'Excelente',
            comentarios: 'Pronunciación perfecta'
        },
        {
            materia: 'Educación Física',
            evaluacion: 'Evaluación Práctica',
            fecha: '2024-03-28',
            calificacion: 9.5,
            peso: '50%',
            estado: 'Excelente',
            comentarios: 'Excelente condición física'
        }
    ];

    // Cargar datos en la tabla
    function loadGradesTable(data = gradesData) {
        const tableBody = document.querySelector('#gradesTable tbody');
        tableBody.innerHTML = '';

        data.forEach(grade => {
            const row = document.createElement('tr');
            
            // Determinar clase CSS para el estado
            let statusClass = '';
            if (grade.calificacion >= 9) statusClass = 'excellent';
            else if (grade.calificacion >= 7) statusClass = 'good';
            else if (grade.calificacion >= 6) statusClass = 'warning';
            else statusClass = 'danger';

            row.innerHTML = `
                <td><strong>${grade.materia}</strong></td>
                <td>${grade.evaluacion}</td>
                <td>${formatDate(grade.fecha)}</td>
                <td><span class="grade-badge ${statusClass}">${grade.calificacion}</span></td>
                <td>${grade.peso}</td>
                <td><span class="status-badge ${statusClass}">${grade.estado}</span></td>
                <td>${grade.comentarios}</td>
            `;
            
            tableBody.appendChild(row);
        });
    }

    // Formatear fecha
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Filtros
    const periodoSelect = document.getElementById('periodo');
    const materiaSelect = document.getElementById('materia');

    function applyFilters() {
        let filteredData = [...gradesData];
        
        // Filtrar por materia
        const selectedMateria = materiaSelect.value;
        if (selectedMateria !== 'todas') {
            filteredData = filteredData.filter(grade => 
                grade.materia.toLowerCase().includes(selectedMateria.toLowerCase())
            );
        }

        // Filtrar por período (simulado)
        const selectedPeriodo = periodoSelect.value;
        if (selectedPeriodo === 'anterior') {
            // Simular datos del período anterior (vacío para este ejemplo)
            filteredData = [];
        }

        loadGradesTable(filteredData);
        updateSummary(filteredData);
    }

    // Actualizar resumen
    function updateSummary(data) {
        if (data.length === 0) {
            document.querySelector('.summary-card:nth-child(1) .grade-display').textContent = '--';
            document.querySelector('.summary-card:nth-child(2) .grade-display').textContent = '0';
            document.querySelector('.summary-card:nth-child(3) .grade-display').textContent = '0';
            return;
        }

        // Calcular promedio
        const average = data.reduce((sum, grade) => sum + grade.calificacion, 0) / data.length;
        document.querySelector('.summary-card:nth-child(1) .grade-display').textContent = average.toFixed(1);

        // Contar materias aprobadas
        const approved = data.filter(grade => grade.calificacion >= 6).length;
        document.querySelector('.summary-card:nth-child(2) .grade-display').textContent = approved;

        // Contar materias en riesgo
        const atRisk = data.filter(grade => grade.calificacion < 7).length;
        document.querySelector('.summary-card:nth-child(3) .grade-display').textContent = atRisk;
    }

    // Event listeners para filtros
    periodoSelect.addEventListener('change', applyFilters);
    materiaSelect.addEventListener('change', applyFilters);

    // Animación de barras de progreso
    function animateProgressBars() {
        const progressBars = document.querySelectorAll('.progress-fill');
        progressBars.forEach((bar, index) => {
            setTimeout(() => {
                bar.style.width = bar.style.width;
            }, index * 200);
        });
    }

    // Agregar estilos dinámicos para badges
    function addDynamicStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .grade-badge, .status-badge {
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 600;
                text-transform: uppercase;
            }
            
            .grade-badge.excellent, .status-badge.excellent {
                background-color: #d4edda;
                color: #155724;
            }
            
            .grade-badge.good, .status-badge.good {
                background-color: #cce7ff;
                color: #004085;
            }
            
            .grade-badge.warning, .status-badge.warning {
                background-color: #fff3cd;
                color: #856404;
            }
            
            .grade-badge.danger, .status-badge.danger {
                background-color: #f8d7da;
                color: #721c24;
            }
        `;
        document.head.appendChild(style);
    }

    // Inicializar página
    addDynamicStyles();
    loadGradesTable();
    setTimeout(animateProgressBars, 500);

    // Funcionalidad de exportar calificaciones (simulada)
    function exportGrades() {
        alert('Funcionalidad de exportación en desarrollo. Las calificaciones se exportarían a PDF o Excel.');
    }

    // Agregar botón de exportar si no existe
    const pageHeader = document.querySelector('.page-header');
    if (pageHeader && !document.querySelector('.export-btn')) {
        const exportBtn = document.createElement('button');
        exportBtn.className = 'export-btn';
        exportBtn.innerHTML = '<i class="fas fa-download"></i> Exportar';
        exportBtn.style.cssText = `
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            margin-top: 10px;
            transition: transform 0.2s ease;
        `;
        exportBtn.addEventListener('click', exportGrades);
        exportBtn.addEventListener('mouseenter', () => {
            exportBtn.style.transform = 'translateY(-2px)';
        });
        exportBtn.addEventListener('mouseleave', () => {
            exportBtn.style.transform = 'translateY(0)';
        });
        pageHeader.appendChild(exportBtn);
    }
});
