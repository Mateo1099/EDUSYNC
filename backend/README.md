# 🎓 EduSync Backend - Sistema Educativo Completo

## 📋 Descripción General

EduSync Backend es una API REST completa desarrollada en **PHP puro** para el sistema educativo EduSync. Está diseñado para funcionar con **XAMPP** y **phpMyAdmin**, utilizando **MySQL** como base de datos.

## 🚀 Características Principales

### ✅ **100% Gratuito**
- PHP nativo (sin frameworks pagos)
- MySQL/MariaDB (incluido en XAMPP)
- Sin dependencias externas costosas

### 🔐 **Sistema de Autenticación Completo**
- Login/Registro con JWT
- Roles: Admin, Estudiante, Padre, Profesor
- Recuperación de contraseñas
- Sesiones seguras

### 📚 **Módulos Implementados**
- **Cursos**: Gestión completa de cursos y inscripciones
- **Biblioteca Digital**: Subida, descarga y gestión de recursos
- **Eventos**: Sistema de eventos escolares
- **Tareas**: Asignación y entrega de tareas
- **Mensajería**: Sistema de mensajes internos
- **Configuraciones**: Personalización por usuario

## 🛠️ Instalación y Configuración

### Prerrequisitos
- XAMPP con PHP 8.2+ y MySQL
- phpMyAdmin (incluido en XAMPP)

### Pasos de Instalación

1. **Copiar archivos del backend**
   ```
   Copiar la carpeta 'backend' a: C:\xampp\htdocs\EDUSYNC\
   ```

2. **Crear base de datos**
   - Abrir phpMyAdmin (http://localhost/phpmyadmin)
   - Crear base de datos: `sistemaeducativoedusync`
   - Importar el archivo: `backend/install/create_tables.sql`

3. **Configurar permisos**
   ```
   Crear carpeta: backend/uploads/biblioteca/
   Dar permisos de escritura
   ```

4. **Verificar configuración**
   - Archivo: `backend/config/database.php`
   - Host: localhost
   - Puerto: 3306
   - Usuario: root
   - Contraseña: (vacía por defecto en XAMPP)

## 📡 Endpoints de la API

### 🔐 Autenticación (`/backend/api/auth.php`)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/login` | Iniciar sesión |
| POST | `/register` | Registrar usuario |
| POST | `/forgot-password` | Recuperar contraseña |
| GET | `/verify-token` | Verificar token JWT |
| GET | `/user-info` | Información del usuario |
| POST | `/logout` | Cerrar sesión |

### 📚 Cursos (`/backend/api/courses.php`)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/courses` | Listar todos los cursos |
| GET | `/courses/{id}` | Obtener curso específico |
| GET | `/my-courses` | Mis cursos inscritos |
| POST | `/enroll` | Inscribirse en curso |
| GET | `/course-schedule/{id}` | Horario del curso |

### 📖 Biblioteca (`/backend/api/biblioteca.php`)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/recursos` | Listar recursos |
| GET | `/search?q=texto` | Buscar recursos |
| GET | `/categorias` | Obtener categorías |
| GET | `/destacados` | Recursos destacados |
| POST | `/upload` | Subir recurso |
| GET | `/download/{id}` | Descargar recurso |
| GET | `/estadisticas` | Estadísticas |

## 🔧 Estructura de Archivos

```
backend/
├── config/
│   └── database.php          # Configuración de BD
├── api/
│   ├── auth.php              # API de autenticación
│   ├── courses.php           # API de cursos
│   ├── biblioteca.php        # API de biblioteca
│   ├── eventos.php           # API de eventos
│   ├── tareas.php            # API de tareas
│   └── mensajes.php          # API de mensajes
├── install/
│   └── create_tables.sql     # Script de creación de BD
├── uploads/
│   └── biblioteca/           # Archivos subidos
└── README.md                 # Esta documentación
```

## 🗄️ Estructura de Base de Datos

### Tablas Principales

1. **usuarios** - Información de usuarios del sistema
2. **cursos** - Catálogo de cursos disponibles
3. **inscripciones** - Relación estudiante-curso
4. **tareas** - Tareas asignadas por profesores
5. **entregas_tareas** - Entregas de estudiantes
6. **biblioteca_recursos** - Recursos de la biblioteca digital
7. **eventos** - Eventos escolares
8. **mensajes** - Sistema de mensajería
9. **horarios** - Horarios de clases
10. **configuraciones_usuario** - Configuraciones personalizadas

## 🔒 Seguridad Implementada

### Autenticación JWT
- Tokens seguros con expiración
- Verificación de firma HMAC-SHA256
- Headers de autorización estándar

### Validación de Datos
- Sanitización de inputs
- Validación de tipos de archivo
- Prevención de SQL Injection con PDO

### Control de Acceso
- Verificación de roles por endpoint
- Autorización basada en tokens
- Validación de permisos por recurso

## 📊 Ejemplos de Uso

### Login de Usuario
```javascript
// Frontend JavaScript
const response = await fetch('/backend/api/auth.php/login', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        email: 'estudiante@edusync.com',
        password: 'mi_contraseña'
    })
});

const data = await response.json();
if (data.success) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
}
```

### Obtener Mis Cursos
```javascript
const response = await fetch('/backend/api/courses.php/my-courses', {
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
});

const data = await response.json();
console.log('Mis cursos:', data.courses);
```

### Buscar en Biblioteca
```javascript
const response = await fetch('/backend/api/biblioteca.php/search?q=matemáticas');
const data = await response.json();
console.log('Recursos encontrados:', data.recursos);
```

## 🚨 Solución de Problemas

### Error de Conexión a BD
```
❌ Error: Conexión a base de datos falló
✅ Solución: Verificar que XAMPP esté ejecutándose
```

### Error de Permisos de Archivo
```
❌ Error: No se puede subir archivo
✅ Solución: Crear carpeta uploads/ con permisos 755
```

### Token JWT Inválido
```
❌ Error: Token inválido o expirado
✅ Solución: Renovar login o verificar clave secreta
```

## 📈 Funcionalidades Avanzadas

### Sistema Pomodoro
- Configuraciones personalizadas por usuario
- Seguimiento de sesiones de estudio
- Estadísticas de productividad

### Gamificación
- Sistema de puntos y logros
- Tabla de clasificación
- Recompensas por actividades

### IA Assistant (EduBot)
- Sugerencias inteligentes
- Recordatorios adaptativos
- Análisis de patrones de estudio

## 🔄 Integración con Frontend

El backend está diseñado para integrarse perfectamente con el frontend existente de EduSync:

1. **Reemplazar datos simulados** en JavaScript
2. **Usar fetch() API** para llamadas HTTP
3. **Manejar tokens JWT** en localStorage
4. **Actualizar UI** basada en respuestas de API

## 📞 Soporte y Mantenimiento

### Logs del Sistema
- Errores registrados en error_log de PHP
- Logs de base de datos en MySQL
- Monitoreo de rendimiento incluido

### Backup Recomendado
```sql
-- Backup completo de la base de datos
mysqldump -u root -p sistemaeducativoedusync > backup_edusync.sql
```

## 🎯 Próximas Mejoras

- [ ] Sistema de notificaciones push
- [ ] Integración con servicios de email
- [ ] API de reportes y analytics
- [ ] Sistema de videoconferencias
- [ ] Aplicación móvil complementaria

---

## 📝 Notas del Desarrollador

Este backend ha sido desarrollado específicamente para EduSync con las siguientes consideraciones:

- **Compatibilidad total** con XAMPP y phpMyAdmin
- **Código completamente documentado** en español
- **Arquitectura escalable** para futuras mejoras
- **Seguridad robusta** siguiendo mejores prácticas
- **Performance optimizado** para entornos educativos

¡EduSync Backend está listo para transformar la experiencia educativa! 🚀📚
