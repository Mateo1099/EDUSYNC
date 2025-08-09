// Recovery Exams JavaScript
class RecoveryExamSystem {
    constructor() {
        this.failedSubjects = [];
        this.recoveryExams = [];
        this.recoveryHistory = [];
        this.currentExam = null;
        this.init();
    }

    init() {
        this.loadMockData();
        this.bindEvents();
        this.renderFailedSubjects();
        this.renderRecoveryExams();
        this.renderRecoveryHistory();
        this.updateStatistics();
    }

    loadMockData() {
        // Mock failed subjects data
        this.failedSubjects = [
            {
                id: 1,
                name: 'Matemáticas Avanzadas',
                code: 'MAT301',
                grade: 4.5,
                teacher: 'Prof. García',
                semester: '2024-1',
                canRecover: true,
                deadline: '2024-08-15'
            },
            {
                id: 2,
                name: 'Física Cuántica',
                code: 'FIS401',
                grade: 3.8,
                teacher: 'Prof. Rodríguez',
                semester: '2024-1',
                canRecover: true,
                deadline: '2024-08-20'
            },
            {
                id: 3,
                name: 'Química Orgánica',
                code: 'QUI201',
                grade: 4.2,
                teacher: 'Prof. López',
                semester: '2024-1',
                canRecover: false,
                deadline: '2024-07-15'
            }
        ];

        // Mock recovery exams data
        this.recoveryExams = [
            {
                id: 1,
                subjectId: 1,
                subjectName: 'Matemáticas Avanzadas',
                status: 'available',
                scheduledDate: null,
                deadline: '2024-08-15',
                attempts: 0,
                maxAttempts: 2,
                questions: this.generateMockQuestions('Matemáticas')
            },
            {
                id: 2,
                subjectId: 2,
                subjectName: 'Física Cuántica',
                status: 'scheduled',
                scheduledDate: '2024-07-25',
                scheduledTime: '10:00',
                deadline: '2024-08-20',
                attempts: 0,
                maxAttempts: 2,
                questions: this.generateMockQuestions('Física')
            }
        ];

        // Mock recovery history
        this.recoveryHistory = [
            {
                id: 1,
                subjectName: 'Álgebra Lineal',
                examDate: '2024-06-15',
                originalGrade: 4.0,
                recoveryGrade: 7.5,
                status: 'approved',
                finalGrade: 7.5
            },
            {
                id: 2,
                subjectName: 'Estadística',
                examDate: '2024-06-20',
                originalGrade: 3.5,
                recoveryGrade: 5.8,
                status: 'failed',
                finalGrade: 3.5
            }
        ];
    }

    generateMockQuestions(subject) {
        const questions = {
            'Matemáticas': [
                {
                    id: 1,
                    question: '¿Cuál es la derivada de f(x) = x³ + 2x² - 5x + 1?',
                    options: [
                        '3x² + 4x - 5',
                        '3x² + 4x + 5',
                        'x³ + 4x - 5',
                        '3x + 4x - 5'
                    ],
                    correct: 0
                },
                {
                    id: 2,
                    question: '¿Cuál es el límite de (x² - 1)/(x - 1) cuando x tiende a 1?',
                    options: ['0', '1', '2', 'Indefinido'],
                    correct: 2
                }
            ],
            'Física': [
                {
                    id: 1,
                    question: '¿Cuál es la ecuación de Schrödinger independiente del tiempo?',
                    options: [
                        'Hψ = Eψ',
                        'E = mc²',
                        'F = ma',
                        'pV = nRT'
                    ],
                    correct: 0
                },
                {
                    id: 2,
                    question: '¿Qué principio establece que no se pueden conocer simultáneamente la posición y el momento de una partícula?',
                    options: [
                        'Principio de Pauli',
                        'Principio de Incertidumbre de Heisenberg',
                        'Principio de Superposición',
                        'Principio de Complementariedad'
                    ],
                    correct: 1
                }
            ]
        };
        return questions[subject] || [];
    }

    bindEvents() {
        // Refresh button
        document.getElementById('refresh-btn').addEventListener('click', () => {
            this.refreshData();
        });

        // Schedule recovery button
        document.getElementById('schedule-recovery-btn').addEventListener('click', () => {
            this.scheduleRecovery();
        });

        // Submit exam button
        document.getElementById('submit-exam-btn').addEventListener('click', () => {
            this.submitExam();
        });

        // Failed subjects selection
        document.addEventListener('click', (e) => {
            if (e.target.closest('.failed-subject-item')) {
                this.selectFailedSubject(e.target.closest('.failed-subject-item'));
            }
        });
    }

    renderFailedSubjects() {
        const container = document.getElementById('failed-subjects');
        container.innerHTML = '';

        if (this.failedSubjects.length === 0) {
            container.innerHTML = `
                <div class="list-group-item text-center text-muted">
                    <i class="fas fa-check-circle fa-2x mb-2"></i>
                    <p class="mb-0">¡No tienes materias reprobadas!</p>
                </div>
            `;
            return;
        }

        this.failedSubjects.forEach(subject => {
            const item = document.createElement('div');
            item.className = 'list-group-item failed-subject-item';
            item.dataset.subjectId = subject.id;
            
            const statusIcon = subject.canRecover ? 
                '<i class="fas fa-redo text-warning"></i>' : 
                '<i class="fas fa-times-circle text-danger"></i>';
            
            item.innerHTML = `
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${subject.name}</h6>
                        <small class="text-muted">${subject.code} - ${subject.teacher}</small>
                        <div class="mt-1">
                            <span class="badge bg-danger">Calificación: ${subject.grade}</span>
                        </div>
                    </div>
                    <div class="text-end">
                        ${statusIcon}
                        <small class="d-block text-muted">
                            ${subject.canRecover ? `Hasta: ${subject.deadline}` : 'Expirado'}
                        </small>
                    </div>
                </div>
            `;
            
            container.appendChild(item);
        });
    }

    renderRecoveryExams() {
        const container = document.getElementById('recovery-exams-container');
        container.innerHTML = '';

        if (this.recoveryExams.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <h4>No hay exámenes de recuperación disponibles</h4>
                    <p>Programa tu examen de recuperación para comenzar</p>
                    <button class="btn btn-primary mt-3" data-bs-toggle="modal" data-bs-target="#scheduleRecoveryModal">
                        <i class="fas fa-calendar-plus me-2"></i>Programar Recuperación
                    </button>
                </div>
            `;
            return;
        }

        this.recoveryExams.forEach(exam => {
            const examCard = this.createExamCard(exam);
            container.appendChild(examCard);
        });
    }

    createExamCard(exam) {
        const card = document.createElement('div');
        card.className = `recovery-exam-card ${exam.status} fade-in`;
        
        const statusInfo = this.getStatusInfo(exam.status);
        const isExpired = new Date(exam.deadline) < new Date();
        
        card.innerHTML = `
            <div class="exam-header">
                <h5 class="exam-title">${exam.subjectName}</h5>
                <span class="exam-status ${statusInfo.class}">${statusInfo.text}</span>
            </div>
            
            <div class="exam-details">
                <div class="exam-detail-item">
                    <i class="fas fa-calendar-alt"></i>
                    <span>Fecha límite: ${exam.deadline}</span>
                </div>
                ${exam.scheduledDate ? `
                    <div class="exam-detail-item">
                        <i class="fas fa-clock"></i>
                        <span>Programado: ${exam.scheduledDate} a las ${exam.scheduledTime}</span>
                    </div>
                ` : ''}
                <div class="exam-detail-item">
                    <i class="fas fa-redo"></i>
                    <span>Intentos: ${exam.attempts}/${exam.maxAttempts}</span>
                </div>
                <div class="exam-detail-item">
                    <i class="fas fa-question-circle"></i>
                    <span>Preguntas: ${exam.questions.length}</span>
                </div>
            </div>
            
            <div class="exam-actions">
                ${this.getExamActions(exam, isExpired)}
            </div>
        `;
        
        return card;
    }

    getStatusInfo(status) {
        const statusMap = {
            'available': { text: 'Disponible', class: 'status-available' },
            'scheduled': { text: 'Programado', class: 'status-pending' },
            'completed': { text: 'Completado', class: 'status-completed' },
            'expired': { text: 'Expirado', class: 'status-expired' }
        };
        return statusMap[status] || { text: 'Desconocido', class: 'status-expired' };
    }

    getExamActions(exam, isExpired) {
        if (isExpired) {
            return '<span class="text-muted">Examen expirado</span>';
        }

        let actions = '';
        
        if (exam.status === 'available') {
            actions += `
                <button class="btn btn-success btn-exam" onclick="recoverySystem.startExam(${exam.id})">
                    <i class="fas fa-play me-2"></i>Iniciar Examen
                </button>
                <button class="btn btn-info btn-exam" data-bs-toggle="modal" data-bs-target="#scheduleRecoveryModal">
                    <i class="fas fa-calendar-plus me-2"></i>Programar
                </button>
            `;
        } else if (exam.status === 'scheduled') {
            actions += `
                <button class="btn btn-success btn-exam" onclick="recoverySystem.startExam(${exam.id})">
                    <i class="fas fa-play me-2"></i>Presentar Ahora
                </button>
                <button class="btn btn-warning btn-exam" onclick="recoverySystem.rescheduleExam(${exam.id})">
                    <i class="fas fa-calendar-alt me-2"></i>Reprogramar
                </button>
            `;
        }
        
        actions += `
            <button class="btn btn-outline-primary btn-exam" onclick="recoverySystem.viewExamDetails(${exam.id})">
                <i class="fas fa-info-circle me-2"></i>Detalles
            </button>
        `;
        
        return actions;
    }

    renderRecoveryHistory() {
        const tbody = document.getElementById('recovery-history-body');
        tbody.innerHTML = '';

        if (this.recoveryHistory.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">
                        <i class="fas fa-history fa-2x mb-2"></i>
                        <p class="mb-0">No hay historial de recuperaciones</p>
                    </td>
                </tr>
            `;
            return;
        }

        this.recoveryHistory.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.subjectName}</td>
                <td>${record.examDate}</td>
                <td><span class="badge bg-danger">${record.originalGrade}</span></td>
                <td><span class="badge ${record.recoveryGrade >= 6 ? 'bg-success' : 'bg-warning'}">${record.recoveryGrade}</span></td>
                <td><span class="badge-status badge-${record.status}">${this.getStatusText(record.status)}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="recoverySystem.viewRecoveryDetails(${record.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    getStatusText(status) {
        const statusMap = {
            'approved': 'Aprobado',
            'failed': 'Reprobado',
            'pending': 'Pendiente',
            'scheduled': 'Programado'
        };
        return statusMap[status] || status;
    }

    updateStatistics() {
        const failedCount = this.failedSubjects.length;
        const pendingCount = this.recoveryExams.filter(exam => exam.status === 'scheduled').length;
        const completedCount = this.recoveryHistory.filter(record => record.status === 'approved').length;

        document.getElementById('failed-count').textContent = failedCount;
        document.getElementById('pending-count').textContent = pendingCount;
        document.getElementById('completed-count').textContent = completedCount;
    }

    startExam(examId) {
        const exam = this.recoveryExams.find(e => e.id === examId);
        if (!exam) return;

        this.currentExam = exam;
        this.renderExamContent(exam);
        
        const modal = new bootstrap.Modal(document.getElementById('recoveryExamModal'));
        modal.show();
    }

    renderExamContent(exam) {
        const container = document.getElementById('exam-content');
        container.innerHTML = `
            <div class="alert alert-info">
                <h5><i class="fas fa-info-circle me-2"></i>Instrucciones</h5>
                <ul class="mb-0">
                    <li>Lee cuidadosamente cada pregunta</li>
                    <li>Selecciona la respuesta correcta</li>
                    <li>Puedes revisar tus respuestas antes de enviar</li>
                    <li>Una vez enviado, no podrás modificar las respuestas</li>
                </ul>
            </div>
            
            <div class="mb-3">
                <h5>Examen de Recuperación: ${exam.subjectName}</h5>
                <div class="progress">
                    <div class="progress-bar" role="progressbar" style="width: 0%" id="exam-progress"></div>
                </div>
                <small class="text-muted">Pregunta <span id="current-question">1</span> de ${exam.questions.length}</small>
            </div>
            
            <div id="questions-container">
                ${exam.questions.map((q, index) => this.renderQuestion(q, index)).join('')}
            </div>
        `;
    }

    renderQuestion(question, index) {
        return `
            <div class="exam-question" data-question-id="${question.id}">
                <div class="question-number">Pregunta ${index + 1}</div>
                <div class="question-text">${question.question}</div>
                <ul class="answer-options">
                    ${question.options.map((option, optIndex) => `
                        <li class="answer-option">
                            <input type="radio" id="q${question.id}_opt${optIndex}" name="question_${question.id}" value="${optIndex}">
                            <label for="q${question.id}_opt${optIndex}">${option}</label>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }

    submitExam() {
        if (!this.currentExam) return;

        const answers = {};
        this.currentExam.questions.forEach(question => {
            const selected = document.querySelector(`input[name="question_${question.id}"]:checked`);
            answers[question.id] = selected ? parseInt(selected.value) : null;
        });

        // Calculate score
        let correct = 0;
        this.currentExam.questions.forEach(question => {
            if (answers[question.id] === question.correct) {
                correct++;
            }
        });

        const score = (correct / this.currentExam.questions.length) * 10;
        const passed = score >= 6.0;

        // Update exam status
        this.currentExam.attempts++;
        this.currentExam.status = 'completed';

        // Add to history
        const historyRecord = {
            id: this.recoveryHistory.length + 1,
            subjectName: this.currentExam.subjectName,
            examDate: new Date().toISOString().split('T')[0],
            originalGrade: this.failedSubjects.find(s => s.id === this.currentExam.subjectId)?.grade || 0,
            recoveryGrade: score.toFixed(1),
            status: passed ? 'approved' : 'failed',
            finalGrade: passed ? score.toFixed(1) : this.failedSubjects.find(s => s.id === this.currentExam.subjectId)?.grade || 0
        };

        this.recoveryHistory.unshift(historyRecord);

        // Show result
        this.showExamResult(score, passed, correct, this.currentExam.questions.length);

        // Update UI
        this.renderRecoveryExams();
        this.renderRecoveryHistory();
        this.updateStatistics();

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('recoveryExamModal'));
        modal.hide();
    }

    showExamResult(score, passed, correct, total) {
        const alertClass = passed ? 'alert-success' : 'alert-danger';
        const icon = passed ? 'fa-check-circle' : 'fa-times-circle';
        const message = passed ? '¡Felicitaciones! Has aprobado el examen de recuperación.' : 'No has alcanzado la calificación mínima. Puedes intentar nuevamente.';

        const alert = document.createElement('div');
        alert.className = `alert ${alertClass} alert-dismissible fade show`;
        alert.innerHTML = `
            <i class="fas ${icon} me-2"></i>
            <strong>${message}</strong>
            <br>
            <small>Calificación: ${score.toFixed(1)}/10 (${correct}/${total} respuestas correctas)</small>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.querySelector('.container-fluid').insertBefore(alert, document.querySelector('.row'));

        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }

    scheduleRecovery() {
        const form = document.getElementById('schedule-recovery-form');
        const formData = new FormData(form);
        
        const subjectId = parseInt(formData.get('subject-select'));
        const date = formData.get('recovery-date');
        const time = formData.get('recovery-time');
        const notes = formData.get('recovery-notes');

        if (!subjectId || !date || !time) {
            alert('Por favor completa todos los campos requeridos.');
            return;
        }

        // Find or create recovery exam
        let exam = this.recoveryExams.find(e => e.subjectId === subjectId);
        if (!exam) {
            const subject = this.failedSubjects.find(s => s.id === subjectId);
            exam = {
                id: this.recoveryExams.length + 1,
                subjectId: subjectId,
                subjectName: subject.name,
                status: 'scheduled',
                scheduledDate: date,
                scheduledTime: time,
                deadline: subject.deadline,
                attempts: 0,
                maxAttempts: 2,
                questions: this.generateMockQuestions(subject.name.includes('Matemáticas') ? 'Matemáticas' : 'Física'),
                notes: notes
            };
            this.recoveryExams.push(exam);
        } else {
            exam.status = 'scheduled';
            exam.scheduledDate = date;
            exam.scheduledTime = time;
            exam.notes = notes;
        }

        // Close modal and update UI
        const modal = bootstrap.Modal.getInstance(document.getElementById('scheduleRecoveryModal'));
        modal.hide();
        
        this.renderRecoveryExams();
        this.updateStatistics();
        
        // Show success message
        this.showSuccessMessage('Examen de recuperación programado exitosamente.');
        
        // Reset form
        form.reset();
    }

    showSuccessMessage(message) {
        const alert = document.createElement('div');
        alert.className = 'alert alert-success alert-dismissible fade show';
        alert.innerHTML = `
            <i class="fas fa-check-circle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.querySelector('.container-fluid').insertBefore(alert, document.querySelector('.row'));

        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 3000);
    }

    refreshData() {
        this.showLoading(true);
        
        // Simulate API call
        setTimeout(() => {
            this.loadMockData();
            this.renderFailedSubjects();
            this.renderRecoveryExams();
            this.renderRecoveryHistory();
            this.updateStatistics();
            this.showLoading(false);
            this.showSuccessMessage('Datos actualizados correctamente.');
        }, 1000);
    }

    showLoading(show) {
        const spinner = document.getElementById('loading-spinner');
        if (show) {
            spinner.classList.remove('d-none');
        } else {
            spinner.classList.add('d-none');
        }
    }

    selectFailedSubject(element) {
        // Remove previous selection
        document.querySelectorAll('.failed-subject-item').forEach(item => {
            item.classList.remove('selected');
        });
        
        // Add selection to clicked item
        element.classList.add('selected');
        
        // Update subject select in modal
        const subjectId = element.dataset.subjectId;
        const subjectSelect = document.getElementById('subject-select');
        subjectSelect.innerHTML = '<option value="">Seleccionar materia...</option>';
        
        this.failedSubjects.filter(s => s.canRecover).forEach(subject => {
            const option = document.createElement('option');
            option.value = subject.id;
            option.textContent = `${subject.name} (${subject.code})`;
            if (subject.id == subjectId) {
                option.selected = true;
            }
            subjectSelect.appendChild(option);
        });
    }

    viewExamDetails(examId) {
        const exam = this.recoveryExams.find(e => e.id === examId);
        if (!exam) return;
        
        alert(`Detalles del examen:\n\nMateria: ${exam.subjectName}\nEstado: ${this.getStatusInfo(exam.status).text}\nIntentos: ${exam.attempts}/${exam.maxAttempts}\nFecha límite: ${exam.deadline}`);
    }

    viewRecoveryDetails(recordId) {
        const record = this.recoveryHistory.find(r => r.id === recordId);
        if (!record) return;
        
        alert(`Detalles de recuperación:\n\nMateria: ${record.subjectName}\nFecha: ${record.examDate}\nCalificación original: ${record.originalGrade}\nCalificación recuperación: ${record.recoveryGrade}\nEstado: ${this.getStatusText(record.status)}`);
    }

    rescheduleExam(examId) {
        const exam = this.recoveryExams.find(e => e.id === examId);
        if (!exam) return;
        
        // Pre-fill the schedule modal with current data
        document.getElementById('subject-select').value = exam.subjectId;
        document.getElementById('recovery-date').value = exam.scheduledDate;
        document.getElementById('recovery-time').value = exam.scheduledTime;
        
        const modal = new bootstrap.Modal(document.getElementById('scheduleRecoveryModal'));
        modal.show();
    }
}

// Initialize the system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.recoverySystem = new RecoveryExamSystem();
    
    // Populate subject select on modal show
    document.getElementById('scheduleRecoveryModal').addEventListener('show.bs.modal', function() {
        const subjectSelect = document.getElementById('subject-select');
        if (subjectSelect.children.length <= 1) {
            recoverySystem.failedSubjects.filter(s => s.canRecover).forEach(subject => {
                const option = document.createElement('option');
                option.value = subject.id;
                option.textContent = `${subject.name} (${subject.code})`;
                subjectSelect.appendChild(option);
            });
        }
        
        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('recovery-date').min = today;
    });
});
