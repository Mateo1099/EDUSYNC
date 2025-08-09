/**
 * INTEGRACIÓN API - EduSync Frontend
 * 
 * Este archivo maneja la integración entre el frontend y el backend API.
 * Reemplaza los datos simulados por llamadas reales a la API REST.
 * 
 * @author EduSync Development Team
 * @version 1.0
 * @since 2024-01-19
 */

// =====================================================
// CONFIGURACIÓN GLOBAL DE LA API
// =====================================================

const API_CONFIG = {
    BASE_URL: '/EDUSYNC/backend/api',
    ENDPOINTS: {
        AUTH: '/auth.php',
        COURSES: '/courses.php',
        BIBLIOTECA: '/biblioteca.php',
        EVENTOS: '/eventos.php',
        TAREAS: '/tareas.php',
        MENSAJES: '/mensajes.php',
        CONFIGURACION: '/configuracion.php'
    },
    TIMEOUT: 10000, // 10 segundos
    RETRY_ATTEMPTS: 3
};

// =====================================================
// CLASE PRINCIPAL DE INTEGRACIÓN API
// =====================================================

class EduSyncAPI {
    constructor() {
        this.token = localStorage.getItem('edusync_token');
        this.user = JSON.parse(localStorage.getItem('edusync_user') || '{}');
        this.baseURL = API_CONFIG.BASE_URL;
    }

    /**
     * Realizar petición HTTP con manejo de errores
     * @param {string} endpoint - Endpoint de la API
     * @param {object} options - Opciones de fetch
     * @returns {Promise<object>} - Respuesta de la API
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...(this.token && { 'Authorization': `Bearer ${this.token}` })
            },
            timeout: API_CONFIG.TIMEOUT
        };

        const finalOptions = { ...defaultOptions, ...options };
        
        try {
            console.log(`🔄 API Request: ${options.method || 'GET'} ${url}`);
            
            const response = await fetch(url, finalOptions);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP ${response.status}`);
            }

            console.log(`✅ API Response: ${url}`, data);
            return data;

        } catch (error) {
            console.error(`❌ API Error: ${url}`, error);
            
            // Manejar errores de autenticación
            if (error.message.includes('401') || error.message.includes('No autorizado')) {
                this.handleAuthError();
            }
            
            throw error;
        }
    }

    /**
     * Manejar errores de autenticación
     */
    handleAuthError() {
        console.warn('🔐 Token expirado o inválido, redirigiendo al login...');
        localStorage.removeItem('edusync_token');
        localStorage.removeItem('edusync_user');
        window.location.href = 'login.html';
    }

    // =====================================================
    // MÉTODOS DE AUTENTICACIÓN
    // =====================================================

    /**
     * Iniciar sesión
     * @param {string} email - Email del usuario
     * @param {string} password - Contraseña
     * @returns {Promise<object>} - Datos del usuario
     */
    async login(email, password) {
        const response = await this.request(`${API_CONFIG.ENDPOINTS.AUTH}/login`, {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        if (response.success) {
            this.token = response.token;
            this.user = response.user;
            
            localStorage.setItem('edusync_token', this.token);
            localStorage.setItem('edusync_user', JSON.stringify(this.user));
            
            console.log('✅ Login exitoso:', this.user);
        }

        return response;
    }

    /**
     * Registrar nuevo usuario
     * @param {object} userData - Datos del usuario
     * @returns {Promise<object>} - Respuesta del registro
     */
    async register(userData) {
        return await this.request(`${API_CONFIG.ENDPOINTS.AUTH}/register`, {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    /**
     * Cerrar sesión
     */
    async logout() {
        try {
            await this.request(`${API_CONFIG.ENDPOINTS.AUTH}/logout`, {
                method: 'POST'
            });
        } catch (error) {
            console.warn('Error al cerrar sesión en el servidor:', error);
        } finally {
            localStorage.removeItem('edusync_token');
            localStorage.removeItem('edusync_user');
            window.location.href = 'login.html';
        }
    }

    /**
     * Verificar token
     * @returns {Promise<boolean>} - Token válido
     */
    async verifyToken() {
        try {
            const response = await this.request(`${API_CONFIG.ENDPOINTS.AUTH}/verify-token`);
            return response.valid;
        } catch (error) {
            return false;
        }
    }

    // =====================================================
    // MÉTODOS DE CURSOS
    // =====================================================

    /**
     * Obtener todos los cursos
     * @param {object} filters - Filtros opcionales
     * @returns {Promise<object>} - Lista de cursos
     */
    async getCourses(filters = {}) {
        const params = new URLSearchParams(filters).toString();
        const endpoint = `${API_CONFIG.ENDPOINTS.COURSES}/courses${params ? '?' + params : ''}`;
        return await this.request(endpoint);
    }

    /**
     * Obtener mis cursos
     * @returns {Promise<object>} - Cursos del estudiante
     */
    async getMyCourses() {
        return await this.request(`${API_CONFIG.ENDPOINTS.COURSES}/my-courses`);
    }

    /**
     * Inscribirse en un curso
     * @param {number} courseId - ID del curso
     * @returns {Promise<object>} - Respuesta de inscripción
     */
    async enrollInCourse(courseId) {
        return await this.request(`${API_CONFIG.ENDPOINTS.COURSES}/enroll`, {
            method: 'POST',
            body: JSON.stringify({ curso_id: courseId })
        });
    }

    // =====================================================
    // MÉTODOS DE BIBLIOTECA
    // =====================================================

    /**
     * Obtener recursos de biblioteca
     * @param {object} filters - Filtros de búsqueda
     * @returns {Promise<object>} - Lista de recursos
     */
    async getLibraryResources(filters = {}) {
        const params = new URLSearchParams(filters).toString();
        const endpoint = `${API_CONFIG.ENDPOINTS.BIBLIOTECA}/recursos${params ? '?' + params : ''}`;
        return await this.request(endpoint);
    }

    /**
     * Buscar recursos
     * @param {string} query - Término de búsqueda
     * @returns {Promise<object>} - Resultados de búsqueda
     */
    async searchLibrary(query) {
        const params = new URLSearchParams({ q: query }).toString();
        return await this.request(`${API_CONFIG.ENDPOINTS.BIBLIOTECA}/search?${params}`);
    }

    /**
     * Obtener recursos destacados
     * @returns {Promise<object>} - Recursos destacados
     */
    async getFeaturedResources() {
        return await this.request(`${API_CONFIG.ENDPOINTS.BIBLIOTECA}/destacados`);
    }

    /**
     * Descargar recurso
     * @param {number} resourceId - ID del recurso
     */
    async downloadResource(resourceId) {
        const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.BIBLIOTECA}/download/${resourceId}`;
        window.open(url, '_blank');
    }

    // =====================================================
    // MÉTODOS DE EVENTOS
    // =====================================================

    /**
     * Obtener eventos
     * @param {object} filters - Filtros de eventos
     * @returns {Promise<object>} - Lista de eventos
     */
    async getEvents(filters = {}) {
        const params = new URLSearchParams(filters).toString();
        const endpoint = `${API_CONFIG.ENDPOINTS.EVENTOS}/eventos${params ? '?' + params : ''}`;
        return await this.request(endpoint);
    }

    /**
     * Obtener próximos eventos
     * @returns {Promise<object>} - Próximos eventos
     */
    async getUpcomingEvents() {
        return await this.request(`${API_CONFIG.ENDPOINTS.EVENTOS}/proximos`);
    }

    /**
     * Inscribirse en evento
     * @param {number} eventId - ID del evento
     * @returns {Promise<object>} - Respuesta de inscripción
     */
    async enrollInEvent(eventId) {
        return await this.request(`${API_CONFIG.ENDPOINTS.EVENTOS}/inscribirse`, {
            method: 'POST',
            body: JSON.stringify({ evento_id: eventId })
        });
    }

    /**
     * Obtener calendario de eventos
     * @param {number} mes - Mes
     * @param {number} año - Año
     * @returns {Promise<object>} - Calendario de eventos
     */
    async getEventCalendar(mes, año) {
        const params = new URLSearchParams({ mes, año }).toString();
        return await this.request(`${API_CONFIG.ENDPOINTS.EVENTOS}/calendario?${params}`);
    }

    // =====================================================
    // MÉTODOS DE TAREAS
    // =====================================================

    /**
     * Obtener tareas
     * @param {object} filters - Filtros de tareas
     * @returns {Promise<object>} - Lista de tareas
     */
    async getTasks(filters = {}) {
        const params = new URLSearchParams(filters).toString();
        const endpoint = `${API_CONFIG.ENDPOINTS.TAREAS}/tareas${params ? '?' + params : ''}`;
        return await this.request(endpoint);
    }

    /**
     * Obtener tareas pendientes
     * @returns {Promise<object>} - Tareas pendientes
     */
    async getPendingTasks() {
        return await this.request(`${API_CONFIG.ENDPOINTS.TAREAS}/pendientes`);
    }

    /**
     * Entregar tarea
     * @param {FormData} formData - Datos de la entrega
     * @returns {Promise<object>} - Respuesta de entrega
     */
    async submitTask(formData) {
        return await this.request(`${API_CONFIG.ENDPOINTS.TAREAS}/entregar`, {
            method: 'POST',
            body: formData,
            headers: {
                ...(this.token && { 'Authorization': `Bearer ${this.token}` })
                // No incluir Content-Type para FormData
            }
        });
    }

    // =====================================================
    // MÉTODOS DE MENSAJES
    // =====================================================

    /**
     * Obtener bandeja de entrada
     * @param {number} page - Página
     * @returns {Promise<object>} - Mensajes recibidos
     */
    async getInbox(page = 1) {
        const params = new URLSearchParams({ page }).toString();
        return await this.request(`${API_CONFIG.ENDPOINTS.MENSAJES}/bandeja-entrada?${params}`);
    }

    /**
     * Obtener mensajes no leídos
     * @returns {Promise<object>} - Mensajes no leídos
     */
    async getUnreadMessages() {
        return await this.request(`${API_CONFIG.ENDPOINTS.MENSAJES}/no-leidos`);
    }

    /**
     * Enviar mensaje
     * @param {object} messageData - Datos del mensaje
     * @returns {Promise<object>} - Respuesta de envío
     */
    async sendMessage(messageData) {
        return await this.request(`${API_CONFIG.ENDPOINTS.MENSAJES}/enviar`, {
            method: 'POST',
            body: JSON.stringify(messageData)
        });
    }

    /**
     * Marcar mensaje como leído
     * @param {number} messageId - ID del mensaje
     * @returns {Promise<object>} - Respuesta
     */
    async markAsRead(messageId) {
        return await this.request(`${API_CONFIG.ENDPOINTS.MENSAJES}/marcar-leido`, {
            method: 'POST',
            body: JSON.stringify({ mensaje_id: messageId })
        });
    }

    // =====================================================
    // MÉTODOS DE CONFIGURACIÓN
    // =====================================================

    /**
     * Obtener configuraciones
     * @returns {Promise<object>} - Configuraciones del usuario
     */
    async getSettings() {
        return await this.request(`${API_CONFIG.ENDPOINTS.CONFIGURACION}/obtener`);
    }

    /**
     * Guardar configuraciones
     * @param {object} settings - Configuraciones
     * @returns {Promise<object>} - Respuesta
     */
    async saveSettings(settings) {
        return await this.request(`${API_CONFIG.ENDPOINTS.CONFIGURACION}/guardar`, {
            method: 'POST',
            body: JSON.stringify({ configuraciones: settings })
        });
    }

    /**
     * Iniciar sesión Pomodoro
     * @param {object} pomodoroConfig - Configuración Pomodoro
     * @returns {Promise<object>} - Respuesta
     */
    async startPomodoroSession(pomodoroConfig) {
        return await this.request(`${API_CONFIG.ENDPOINTS.CONFIGURACION}/iniciar-pomodoro`, {
            method: 'POST',
            body: JSON.stringify(pomodoroConfig)
        });
    }

    /**
     * Finalizar sesión Pomodoro
     * @param {object} sessionData - Datos de la sesión
     * @returns {Promise<object>} - Respuesta
     */
    async finishPomodoroSession(sessionData) {
        return await this.request(`${API_CONFIG.ENDPOINTS.CONFIGURACION}/finalizar-pomodoro`, {
            method: 'POST',
            body: JSON.stringify(sessionData)
        });
    }

    /**
     * Obtener estadísticas Pomodoro
     * @returns {Promise<object>} - Estadísticas
     */
    async getPomodoroStats() {
        return await this.request(`${API_CONFIG.ENDPOINTS.CONFIGURACION}/estadisticas-pomodoro`);
    }

    /**
     * Obtener estadísticas de gamificación
     * @returns {Promise<object>} - Estadísticas de gamificación
     */
    async getGamificationStats() {
        return await this.request(`${API_CONFIG.ENDPOINTS.CONFIGURACION}/gamificacion`);
    }
}

// =====================================================
// UTILIDADES DE INTEGRACIÓN
// =====================================================

/**
 * Mostrar notificación de éxito
 * @param {string} message - Mensaje
 */
function showSuccessNotification(message) {
    // Crear notificación toast
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // Mostrar y ocultar automáticamente
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => document.body.removeChild(toast), 300);
    }, 3000);
}

/**
 * Mostrar notificación de error
 * @param {string} message - Mensaje de error
 */
function showErrorNotification(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => document.body.removeChild(toast), 300);
    }, 5000);
}

/**
 * Mostrar indicador de carga
 * @param {string} container - Selector del contenedor
 */
function showLoadingIndicator(container) {
    const element = document.querySelector(container);
    if (element) {
        element.innerHTML = `
            <div class="loading-indicator">
                <div class="spinner"></div>
                <p>Cargando...</p>
            </div>
        `;
    }
}

/**
 * Formatear fecha para mostrar
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} - Fecha formateada
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Formatear tamaño de archivo
 * @param {number} bytes - Tamaño en bytes
 * @returns {string} - Tamaño formateado
 */
function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// =====================================================
// INICIALIZACIÓN GLOBAL
// =====================================================

// Crear instancia global de la API
window.eduSyncAPI = new EduSyncAPI();

// Verificar autenticación al cargar la página
document.addEventListener('DOMContentLoaded', async () => {
    const currentPage = window.location.pathname.split('/').pop();
    const publicPages = ['index.html', 'login.html', 'formulario de registro.html', 'olvidastetucontraseña.html'];
    
    // Si no es una página pública, verificar autenticación
    if (!publicPages.includes(currentPage) && currentPage !== '') {
        const token = localStorage.getItem('edusync_token');
        
        if (!token) {
            console.warn('🔐 No hay token, redirigiendo al login...');
            window.location.href = 'login.html';
            return;
        }
        
        // Verificar si el token es válido
        const isValid = await window.eduSyncAPI.verifyToken();
        if (!isValid) {
            console.warn('🔐 Token inválido, redirigiendo al login...');
            localStorage.removeItem('edusync_token');
            localStorage.removeItem('edusync_user');
            window.location.href = 'login.html';
            return;
        }
        
        console.log('✅ Usuario autenticado correctamente');
    }
});

// Agregar estilos CSS para las notificaciones
const toastStyles = `
<style>
.toast {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    padding: 16px;
    min-width: 300px;
    transform: translateX(400px);
    transition: transform 0.3s ease;
    z-index: 10000;
}

.toast.show {
    transform: translateX(0);
}

.toast-success {
    border-left: 4px solid #28a745;
}

.toast-error {
    border-left: 4px solid #dc3545;
}

.toast-content {
    display: flex;
    align-items: center;
    gap: 12px;
}

.toast-success .fas {
    color: #28a745;
}

.toast-error .fas {
    color: #dc3545;
}

.loading-indicator {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    color: #6c757d;
}

.spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid #007bff;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', toastStyles);

console.log('🚀 EduSync API Integration loaded successfully!');
