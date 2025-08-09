/**
 * JAVASCRIPT PARA PERFIL DE USUARIO - EduSync
 * 
 * Maneja la funcionalidad interactiva del perfil:
 * - Edición de información personal
 * - Cambio de foto de perfil
 * - Validación de formularios
 * - Integración con API
 * 
 * @author EduSync Development Team
 * @version 1.0
 * @since 2024-01-20
 */

// =====================================================
// VARIABLES GLOBALES Y CONFIGURACIÓN
// =====================================================

let isEditingPersonal = false;
let isEditingAcademic = false;
let isEditingEmergency = false;

// Datos del usuario (se cargarán desde la API)
let userData = {
    personal: {
        nombre: 'Juan Carlos Pérez',
        email: 'juan.perez@edusync.edu',
        telefono: '+52 555 123 4567',
        fecha_nacimiento: '2024-01-15',
        direccion: 'Av. Reforma 123, Col. Centro',
        matricula: '2024001234'
    },
    academic: {
        grado: '2° Secundaria',
        grupo: 'A',
        turno: 'Matutino',
        año_ingreso: '2023',
        promedio: '9.2'
    },
    emergency: {
        nombre: 'María Pérez González',
        telefono: '+52 555 987 6543',
        relacion: 'Madre',
        email: 'maria.perez@email.com'
    },
    stats: {
        cursos_inscritos: 8,
        tareas_completadas: 45,
        promedio_general: 9.2,
        asistencia: 95
    }
};

// =====================================================
// INICIALIZACIÓN
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🎓 Perfil EduSync - Inicializando...');
    
    initializeProfile();
    setupEventListeners();
    loadUserData();
    updateStats();
    
    console.log('✅ Perfil inicializado correctamente');
});

// =====================================================
// FUNCIONES DE INICIALIZACIÓN
// =====================================================

/**
 * Inicializar componentes del perfil
 */
function initializeProfile() {
    // Mostrar información del usuario
    displayUserInfo();
    
    // Configurar formularios como solo lectura inicialmente
    setFormReadOnly('personal-form', true);
    setFormReadOnly('academic-form', true);
    setFormReadOnly('emergency-form', true);
    
    // Mostrar mensaje de bienvenida
    showWelcomeMessage();
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Botones de edición
    const editPersonalBtn = document.getElementById('editPersonalInfo');
    const editAcademicBtn = document.getElementById('editAcademicInfo');
    const editEmergencyBtn = document.getElementById('editEmergencyContact');
    
    if (editPersonalBtn) {
        editPersonalBtn.addEventListener('click', () => toggleEdit('personal'));
    }
    
    if (editAcademicBtn) {
        editAcademicBtn.addEventListener('click', () => toggleEdit('academic'));
    }
    
    if (editEmergencyBtn) {
        editEmergencyBtn.addEventListener('click', () => toggleEdit('emergency'));
    }
    
    // Cambio de foto de perfil
    const changePhotoBtn = document.getElementById('changePhotoBtn');
    const photoInput = document.getElementById('photoInput');
    
    if (changePhotoBtn) {
        changePhotoBtn.addEventListener('click', () => {
            if (photoInput) {
                photoInput.click();
            }
        });
    }
    
    if (photoInput) {
        photoInput.addEventListener('change', handlePhotoChange);
    }
    
    // Overlay de foto
    const photoOverlay = document.querySelector('.photo-overlay');
    if (photoOverlay) {
        photoOverlay.addEventListener('click', () => {
            if (photoInput) {
                photoInput.click();
            }
        });
    }
    
    // Formularios
    setupFormListeners();
}

/**
 * Configurar listeners de formularios
 */
function setupFormListeners() {
    // Formulario de información personal
    const personalForm = document.getElementById('personal-form');
    if (personalForm) {
        personalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            savePersonalInfo();
        });
    }
    
    // Formulario académico
    const academicForm = document.getElementById('academic-form');
    if (academicForm) {
        academicForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveAcademicInfo();
        });
    }
    
    // Formulario de contacto de emergencia
    const emergencyForm = document.getElementById('emergency-form');
    if (emergencyForm) {
        emergencyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveEmergencyContact();
        });
    }
}

// =====================================================
// FUNCIONES DE DATOS
// =====================================================

/**
 * Cargar datos del usuario desde la API
 */
async function loadUserData() {
    try {
        showLoadingState(true);
        
        // Verificar si tenemos la API disponible
        if (window.eduSyncAPI) {
            const response = await window.eduSyncAPI.request('/auth.php/user-info');
            if (response.success) {
                updateUserDataFromAPI(response.user);
            }
        }
        
        displayUserInfo();
        
    } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
        showNotification('Error al cargar información del perfil', 'error');
    } finally {
        showLoadingState(false);
    }
}

/**
 * Actualizar datos del usuario desde la API
 */
function updateUserDataFromAPI(apiUser) {
    userData.personal.nombre = apiUser.nombre || userData.personal.nombre;
    userData.personal.email = apiUser.email || userData.personal.email;
    userData.personal.telefono = apiUser.telefono || userData.personal.telefono;
    userData.personal.fecha_nacimiento = apiUser.fecha_nacimiento || userData.personal.fecha_nacimiento;
    userData.personal.direccion = apiUser.direccion || userData.personal.direccion;
}

/**
 * Mostrar información del usuario en la interfaz
 */
function displayUserInfo() {
    // Información personal
    setFieldValue('nombre', userData.personal.nombre);
    setFieldValue('email', userData.personal.email);
    setFieldValue('telefono', userData.personal.telefono);
    setFieldValue('fecha_nacimiento', userData.personal.fecha_nacimiento);
    setFieldValue('direccion', userData.personal.direccion);
    setFieldValue('matricula', userData.personal.matricula);
    
    // Información académica
    setFieldValue('grado', userData.academic.grado);
    setFieldValue('grupo', userData.academic.grupo);
    setFieldValue('turno', userData.academic.turno);
    setFieldValue('año_ingreso', userData.academic.año_ingreso);
    setFieldValue('promedio', userData.academic.promedio);
    
    // Contacto de emergencia
    setFieldValue('contacto_nombre', userData.emergency.nombre);
    setFieldValue('contacto_telefono', userData.emergency.telefono);
    setFieldValue('contacto_relacion', userData.emergency.relacion);
    setFieldValue('contacto_email', userData.emergency.email);
}

/**
 * Actualizar estadísticas del usuario
 */
function updateStats() {
    const statsElements = {
        'cursos-stat': userData.stats.cursos_inscritos,
        'tareas-stat': userData.stats.tareas_completadas,
        'promedio-stat': userData.stats.promedio_general,
        'asistencia-stat': userData.stats.asistencia + '%'
    };
    
    Object.entries(statsElements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            animateNumber(element, value);
        }
    });
}

// =====================================================
// FUNCIONES DE EDICIÓN
// =====================================================

/**
 * Alternar modo de edición
 */
function toggleEdit(section) {
    const isEditing = getEditingState(section);
    
    if (isEditing) {
        // Cancelar edición
        cancelEdit(section);
    } else {
        // Iniciar edición
        startEdit(section);
    }
}

/**
 * Iniciar edición de una sección
 */
function startEdit(section) {
    setEditingState(section, true);
    setFormReadOnly(`${section}-form`, false);
    updateEditButton(section, true);
    
    showNotification(`Modo de edición activado para ${getSectionName(section)}`, 'info');
}

/**
 * Cancelar edición
 */
function cancelEdit(section) {
    setEditingState(section, false);
    setFormReadOnly(`${section}-form`, true);
    updateEditButton(section, false);
    
    // Restaurar valores originales
    displayUserInfo();
    
    showNotification('Cambios cancelados', 'warning');
}

/**
 * Obtener estado de edición
 */
function getEditingState(section) {
    switch (section) {
        case 'personal': return isEditingPersonal;
        case 'academic': return isEditingAcademic;
        case 'emergency': return isEditingEmergency;
        default: return false;
    }
}

/**
 * Establecer estado de edición
 */
function setEditingState(section, state) {
    switch (section) {
        case 'personal': isEditingPersonal = state; break;
        case 'academic': isEditingAcademic = state; break;
        case 'emergency': isEditingEmergency = state; break;
    }
}

/**
 * Actualizar botón de edición
 */
function updateEditButton(section, isEditing) {
    const button = document.getElementById(`edit${section.charAt(0).toUpperCase() + section.slice(1)}Info`) ||
                  document.getElementById(`edit${section.charAt(0).toUpperCase() + section.slice(1)}Contact`);
    
    if (button) {
        if (isEditing) {
            button.innerHTML = '<i class="fas fa-times"></i> Cancelar';
            button.classList.add('btn-secondary');
            button.classList.remove('btn-primary');
        } else {
            button.innerHTML = '<i class="fas fa-edit"></i> Editar';
            button.classList.add('btn-primary');
            button.classList.remove('btn-secondary');
        }
    }
}

// =====================================================
// FUNCIONES DE GUARDADO
// =====================================================

/**
 * Guardar información personal
 */
async function savePersonalInfo() {
    try {
        const formData = getFormData('personal-form');
        
        if (!validatePersonalInfo(formData)) {
            return;
        }
        
        showLoadingState(true);
        
        // Actualizar datos locales
        Object.assign(userData.personal, formData);
        
        // Enviar a la API si está disponible
        if (window.eduSyncAPI) {
            await window.eduSyncAPI.request('/auth.php/update-profile', {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
        }
        
        // Finalizar edición
        setEditingState('personal', false);
        setFormReadOnly('personal-form', true);
        updateEditButton('personal', false);
        
        showNotification('Información personal actualizada correctamente', 'success');
        
    } catch (error) {
        console.error('Error al guardar información personal:', error);
        showNotification('Error al guardar la información', 'error');
    } finally {
        showLoadingState(false);
    }
}

/**
 * Guardar información académica
 */
async function saveAcademicInfo() {
    try {
        const formData = getFormData('academic-form');
        
        showLoadingState(true);
        
        // Actualizar datos locales
        Object.assign(userData.academic, formData);
        
        // Finalizar edición
        setEditingState('academic', false);
        setFormReadOnly('academic-form', true);
        updateEditButton('academic', false);
        
        showNotification('Información académica actualizada correctamente', 'success');
        
    } catch (error) {
        console.error('Error al guardar información académica:', error);
        showNotification('Error al guardar la información', 'error');
    } finally {
        showLoadingState(false);
    }
}

/**
 * Guardar contacto de emergencia
 */
async function saveEmergencyContact() {
    try {
        const formData = getFormData('emergency-form');
        
        if (!validateEmergencyContact(formData)) {
            return;
        }
        
        showLoadingState(true);
        
        // Actualizar datos locales
        Object.assign(userData.emergency, formData);
        
        // Finalizar edición
        setEditingState('emergency', false);
        setFormReadOnly('emergency-form', true);
        updateEditButton('emergency', false);
        
        showNotification('Contacto de emergencia actualizado correctamente', 'success');
        
    } catch (error) {
        console.error('Error al guardar contacto de emergencia:', error);
        showNotification('Error al guardar la información', 'error');
    } finally {
        showLoadingState(false);
    }
}

// =====================================================
// FUNCIONES DE VALIDACIÓN
// =====================================================

/**
 * Validar información personal
 */
function validatePersonalInfo(data) {
    if (!data.nombre || data.nombre.trim().length < 2) {
        showNotification('El nombre debe tener al menos 2 caracteres', 'error');
        return false;
    }
    
    if (!data.email || !isValidEmail(data.email)) {
        showNotification('Ingresa un email válido', 'error');
        return false;
    }
    
    if (!data.telefono || data.telefono.trim().length < 10) {
        showNotification('Ingresa un teléfono válido', 'error');
        return false;
    }
    
    return true;
}

/**
 * Validar contacto de emergencia
 */
function validateEmergencyContact(data) {
    if (!data.contacto_nombre || data.contacto_nombre.trim().length < 2) {
        showNotification('El nombre del contacto debe tener al menos 2 caracteres', 'error');
        return false;
    }
    
    if (!data.contacto_telefono || data.contacto_telefono.trim().length < 10) {
        showNotification('Ingresa un teléfono válido para el contacto', 'error');
        return false;
    }
    
    return true;
}

/**
 * Validar email
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// =====================================================
// FUNCIONES DE FOTO DE PERFIL
// =====================================================

/**
 * Manejar cambio de foto
 */
function handlePhotoChange(event) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
        showNotification('Por favor selecciona una imagen válida', 'error');
        return;
    }
    
    // Validar tamaño (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showNotification('La imagen debe ser menor a 5MB', 'error');
        return;
    }
    
    // Mostrar preview
    const reader = new FileReader();
    reader.onload = function(e) {
        const profilePhoto = document.getElementById('profilePhoto');
        if (profilePhoto) {
            profilePhoto.src = e.target.result;
            showNotification('Foto de perfil actualizada', 'success');
        }
    };
    reader.readAsDataURL(file);
    
    // Aquí se podría enviar la imagen al servidor
    uploadProfilePhoto(file);
}

/**
 * Subir foto de perfil al servidor
 */
async function uploadProfilePhoto(file) {
    try {
        const formData = new FormData();
        formData.append('photo', file);
        
        // Simular subida (reemplazar con API real)
        console.log('📸 Subiendo foto de perfil...', file.name);
        
        // Si hay API disponible, usar:
        // await window.eduSyncAPI.uploadProfilePhoto(formData);
        
    } catch (error) {
        console.error('Error al subir foto:', error);
        showNotification('Error al subir la foto', 'error');
    }
}

// =====================================================
// FUNCIONES UTILITARIAS
// =====================================================

/**
 * Establecer valor de campo
 */
function setFieldValue(fieldId, value) {
    const field = document.getElementById(fieldId);
    if (field) {
        field.value = value || '';
    }
}

/**
 * Obtener datos de formulario
 */
function getFormData(formId) {
    const form = document.getElementById(formId);
    if (!form) return {};
    
    const formData = new FormData(form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    return data;
}

/**
 * Establecer formulario como solo lectura
 */
function setFormReadOnly(formId, readOnly) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.disabled = readOnly;
    });
}

/**
 * Obtener nombre de sección
 */
function getSectionName(section) {
    const names = {
        'personal': 'información personal',
        'academic': 'información académica',
        'emergency': 'contacto de emergencia'
    };
    return names[section] || section;
}

/**
 * Mostrar estado de carga
 */
function showLoadingState(loading) {
    const container = document.querySelector('.profile-container');
    if (container) {
        if (loading) {
            container.classList.add('loading');
        } else {
            container.classList.remove('loading');
        }
    }
}

/**
 * Animar números
 */
function animateNumber(element, targetValue) {
    const startValue = 0;
    const duration = 1000;
    const startTime = performance.now();
    
    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const currentValue = startValue + (parseFloat(targetValue) - startValue) * progress;
        
        if (typeof targetValue === 'string' && targetValue.includes('%')) {
            element.textContent = Math.round(currentValue) + '%';
        } else {
            element.textContent = Math.round(currentValue * 10) / 10;
        }
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }
    
    requestAnimationFrame(animate);
}

/**
 * Mostrar mensaje de bienvenida
 */
function showWelcomeMessage() {
    const userName = userData.personal.nombre.split(' ')[0];
    console.log(`👋 ¡Bienvenido ${userName}! Tu perfil está listo.`);
}

/**
 * Mostrar notificación
 */
function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Agregar al DOM
    document.body.appendChild(notification);
    
    // Mostrar con animación
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Ocultar automáticamente
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

/**
 * Obtener icono de notificación
 */
function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// =====================================================
// ESTILOS DINÁMICOS PARA NOTIFICACIONES
// =====================================================

// Agregar estilos CSS para notificaciones
const notificationStyles = `
<style>
.notification {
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

.notification.show {
    transform: translateX(0);
}

.notification-success {
    border-left: 4px solid #28a745;
}

.notification-error {
    border-left: 4px solid #dc3545;
}

.notification-warning {
    border-left: 4px solid #ffc107;
}

.notification-info {
    border-left: 4px solid #17a2b8;
}

.notification-content {
    display: flex;
    align-items: center;
    gap: 12px;
}

.notification-success .fas {
    color: #28a745;
}

.notification-error .fas {
    color: #dc3545;
}

.notification-warning .fas {
    color: #ffc107;
}

.notification-info .fas {
    color: #17a2b8;
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', notificationStyles);

console.log('🎓 Perfil EduSync - JavaScript cargado correctamente');
