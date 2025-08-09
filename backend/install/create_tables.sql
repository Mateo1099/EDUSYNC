-- =====================================================
-- SCRIPT DE CREACIÓN DE TABLAS - EduSync Backend
-- =====================================================
-- Este script crea todas las tablas necesarias para el
-- sistema educativo EduSync. Ejecutar en phpMyAdmin.
-- 
-- Base de datos: edusync
-- Autor: EduSync Development Team
-- Versión: 1.0
-- Fecha: 2024-01-19
-- =====================================================

-- Usar la base de datos existente
USE edusync;

-- =====================================================
-- TABLA: usuarios (mejorada de la existente)
-- =====================================================
-- Almacena información de todos los usuarios del sistema
-- Roles: admin, estudiante, padre, profesor
-- =====================================================

-- Crear la tabla usuarios si no existe
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'estudiante', 'padre', 'profesor') DEFAULT 'estudiante',
    estado ENUM('activo', 'inactivo', 'suspendido') DEFAULT 'activo',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultima_conexion TIMESTAMP NULL,
    avatar VARCHAR(255) NULL,
    telefono VARCHAR(20) NULL,
    fecha_nacimiento DATE NULL,
    direccion TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Si la tabla ya existía, agregar las columnas que puedan faltar
ALTER TABLE usuarios 
ADD COLUMN IF NOT EXISTS rol ENUM('admin', 'estudiante', 'padre', 'profesor') DEFAULT 'estudiante',
ADD COLUMN IF NOT EXISTS estado ENUM('activo', 'inactivo', 'suspendido') DEFAULT 'activo',
ADD COLUMN IF NOT EXISTS fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS ultima_conexion TIMESTAMP NULL,
ADD COLUMN IF NOT EXISTS avatar VARCHAR(255) NULL,
ADD COLUMN IF NOT EXISTS telefono VARCHAR(20) NULL,
ADD COLUMN IF NOT EXISTS fecha_nacimiento DATE NULL,
ADD COLUMN IF NOT EXISTS direccion TEXT NULL;

-- =====================================================
-- TABLA: cursos
-- =====================================================
-- Almacena información de los cursos disponibles
-- =====================================================

CREATE TABLE IF NOT EXISTS cursos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    codigo_curso VARCHAR(50) UNIQUE NOT NULL,
    profesor_id INT,
    creditos INT DEFAULT 3,
    semestre VARCHAR(20),
    año_academico YEAR DEFAULT (YEAR(CURDATE())),
    estado ENUM('activo', 'inactivo', 'finalizado') DEFAULT 'activo',
    fecha_inicio DATE,
    fecha_fin DATE,
    cupo_maximo INT DEFAULT 30,
    imagen_curso VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Índices para mejor rendimiento
    INDEX idx_profesor (profesor_id),
    INDEX idx_codigo (codigo_curso),
    INDEX idx_estado (estado),
    
    -- Relación con tabla usuarios (profesor)
    FOREIGN KEY (profesor_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: inscripciones
-- =====================================================
-- Relación muchos a muchos entre estudiantes y cursos
-- =====================================================

CREATE TABLE IF NOT EXISTS inscripciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    estudiante_id INT NOT NULL,
    curso_id INT NOT NULL,
    fecha_inscripcion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('inscrito', 'retirado', 'completado') DEFAULT 'inscrito',
    calificacion_final DECIMAL(4,2) NULL,
    asistencia_porcentaje DECIMAL(5,2) DEFAULT 0.00,
    
    -- Índices
    INDEX idx_estudiante (estudiante_id),
    INDEX idx_curso (curso_id),
    INDEX idx_estado (estado),
    
    -- Clave única para evitar inscripciones duplicadas
    UNIQUE KEY unique_inscripcion (estudiante_id, curso_id),
    
    -- Relaciones foráneas
    FOREIGN KEY (estudiante_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (curso_id) REFERENCES cursos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: tareas
-- =====================================================
-- Almacena las tareas asignadas en los cursos
-- =====================================================

CREATE TABLE IF NOT EXISTS tareas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    curso_id INT NOT NULL,
    profesor_id INT NOT NULL,
    fecha_asignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_vencimiento DATETIME NOT NULL,
    puntos_maximos DECIMAL(5,2) DEFAULT 100.00,
    tipo ENUM('tarea', 'examen', 'proyecto', 'quiz') DEFAULT 'tarea',
    estado ENUM('borrador', 'publicada', 'cerrada') DEFAULT 'borrador',
    archivo_adjunto VARCHAR(255) NULL,
    instrucciones_especiales TEXT,
    
    -- Índices
    INDEX idx_curso (curso_id),
    INDEX idx_profesor (profesor_id),
    INDEX idx_fecha_vencimiento (fecha_vencimiento),
    INDEX idx_estado (estado),
    
    -- Relaciones foráneas
    FOREIGN KEY (curso_id) REFERENCES cursos(id) ON DELETE CASCADE,
    FOREIGN KEY (profesor_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: entregas_tareas
-- =====================================================
-- Almacena las entregas de tareas por estudiantes
-- =====================================================

CREATE TABLE IF NOT EXISTS entregas_tareas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tarea_id INT NOT NULL,
    estudiante_id INT NOT NULL,
    fecha_entrega TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    archivo_entrega VARCHAR(255),
    comentarios_estudiante TEXT,
    calificacion DECIMAL(5,2) NULL,
    comentarios_profesor TEXT,
    estado ENUM('entregada', 'calificada', 'tarde', 'no_entregada') DEFAULT 'entregada',
    fecha_calificacion TIMESTAMP NULL,
    
    -- Índices
    INDEX idx_tarea (tarea_id),
    INDEX idx_estudiante (estudiante_id),
    INDEX idx_estado (estado),
    
    -- Clave única para evitar entregas duplicadas
    UNIQUE KEY unique_entrega (tarea_id, estudiante_id),
    
    -- Relaciones foráneas
    FOREIGN KEY (tarea_id) REFERENCES tareas(id) ON DELETE CASCADE,
    FOREIGN KEY (estudiante_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: biblioteca_recursos
-- =====================================================
-- Almacena los recursos de la biblioteca digital
-- =====================================================

CREATE TABLE IF NOT EXISTS biblioteca_recursos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    autor VARCHAR(255),
    categoria ENUM('libros', 'documentos', 'videos', 'audios', 'presentaciones', 'investigacion') NOT NULL,
    materia ENUM('matematicas', 'ciencias', 'historia', 'literatura', 'idiomas', 'arte', 'general') DEFAULT 'general',
    tipo_archivo VARCHAR(10) NOT NULL, -- PDF, DOCX, MP4, etc.
    ruta_archivo VARCHAR(500) NOT NULL,
    tamaño_archivo BIGINT, -- en bytes
    descargas INT DEFAULT 0,
    calificacion_promedio DECIMAL(3,2) DEFAULT 0.00,
    total_calificaciones INT DEFAULT 0,
    etiquetas JSON, -- Array de etiquetas
    subido_por INT,
    fecha_subida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'revision') DEFAULT 'activo',
    destacado BOOLEAN DEFAULT FALSE,
    
    -- Índices
    INDEX idx_categoria (categoria),
    INDEX idx_materia (materia),
    INDEX idx_subido_por (subido_por),
    INDEX idx_estado (estado),
    INDEX idx_destacado (destacado),
    FULLTEXT idx_busqueda (titulo, descripcion, autor),
    
    -- Relación foránea
    FOREIGN KEY (subido_por) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: eventos
-- =====================================================
-- Almacena los eventos escolares
-- =====================================================

CREATE TABLE IF NOT EXISTS eventos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    categoria ENUM('academico', 'deportivo', 'cultural', 'social', 'administrativo') NOT NULL,
    fecha_evento DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME,
    ubicacion VARCHAR(255),
    organizador_id INT,
    capacidad_maxima INT,
    participantes_actuales INT DEFAULT 0,
    imagen_evento VARCHAR(255),
    requiere_inscripcion BOOLEAN DEFAULT FALSE,
    estado ENUM('programado', 'en_curso', 'finalizado', 'cancelado') DEFAULT 'programado',
    recordatorio_enviado BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Índices
    INDEX idx_categoria (categoria),
    INDEX idx_fecha (fecha_evento),
    INDEX idx_organizador (organizador_id),
    INDEX idx_estado (estado),
    
    -- Relación foránea
    FOREIGN KEY (organizador_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: participantes_eventos
-- =====================================================
-- Relación muchos a muchos entre usuarios y eventos
-- =====================================================

CREATE TABLE IF NOT EXISTS participantes_eventos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    evento_id INT NOT NULL,
    usuario_id INT NOT NULL,
    fecha_inscripcion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('inscrito', 'asistio', 'no_asistio', 'cancelado') DEFAULT 'inscrito',
    
    -- Índices
    INDEX idx_evento (evento_id),
    INDEX idx_usuario (usuario_id),
    
    -- Clave única para evitar inscripciones duplicadas
    UNIQUE KEY unique_participacion (evento_id, usuario_id),
    
    -- Relaciones foráneas
    FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: mensajes
-- =====================================================
-- Sistema de mensajería interna
-- =====================================================

CREATE TABLE IF NOT EXISTS mensajes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    remitente_id INT NOT NULL,
    destinatario_id INT NOT NULL,
    asunto VARCHAR(255) NOT NULL,
    contenido TEXT NOT NULL,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_lectura TIMESTAMP NULL,
    leido BOOLEAN DEFAULT FALSE,
    importante BOOLEAN DEFAULT FALSE,
    archivado BOOLEAN DEFAULT FALSE,
    eliminado_remitente BOOLEAN DEFAULT FALSE,
    eliminado_destinatario BOOLEAN DEFAULT FALSE,
    
    -- Índices
    INDEX idx_remitente (remitente_id),
    INDEX idx_destinatario (destinatario_id),
    INDEX idx_fecha_envio (fecha_envio),
    INDEX idx_leido (leido),
    
    -- Relaciones foráneas
    FOREIGN KEY (remitente_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (destinatario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: horarios
-- =====================================================
-- Almacena los horarios de clases
-- =====================================================

CREATE TABLE IF NOT EXISTS horarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    curso_id INT NOT NULL,
    dia_semana ENUM('lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo') NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    aula VARCHAR(100),
    tipo ENUM('clase', 'laboratorio', 'examen', 'tutoria') DEFAULT 'clase',
    activo BOOLEAN DEFAULT TRUE,
    
    -- Índices
    INDEX idx_curso (curso_id),
    INDEX idx_dia (dia_semana),
    INDEX idx_hora_inicio (hora_inicio),
    
    -- Relación foránea
    FOREIGN KEY (curso_id) REFERENCES cursos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: configuraciones_usuario
-- =====================================================
-- Almacena las configuraciones personalizadas de cada usuario
-- =====================================================

CREATE TABLE IF NOT EXISTS configuraciones_usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    configuraciones JSON NOT NULL, -- Almacena todas las configuraciones en formato JSON
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Índices
    INDEX idx_usuario (usuario_id),
    
    -- Clave única por usuario
    UNIQUE KEY unique_config_usuario (usuario_id),
    
    -- Relación foránea
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: sesiones_pomodoro
-- =====================================================
-- Almacena las sesiones de técnica Pomodoro
-- =====================================================

CREATE TABLE IF NOT EXISTS sesiones_pomodoro (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    fecha_sesion DATE NOT NULL,
    tiempo_trabajo INT NOT NULL, -- en minutos
    tiempo_descanso_corto INT NOT NULL, -- en minutos
    tiempo_descanso_largo INT NOT NULL, -- en minutos
    pomodoros_completados INT DEFAULT 0,
    tiempo_total_estudio INT DEFAULT 0, -- en minutos
    tarea_asociada VARCHAR(255),
    notas TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Índices
    INDEX idx_usuario (usuario_id),
    INDEX idx_fecha (fecha_sesion),
    
    -- Relación foránea
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- INSERTAR DATOS DE EJEMPLO
-- =====================================================

-- Insertar usuario administrador por defecto
INSERT IGNORE INTO usuarios (id, nombre, email, password, rol, estado) VALUES 
(1, 'Administrador EduSync', 'admin@edusync.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'activo');

-- Insertar algunos cursos de ejemplo
INSERT IGNORE INTO cursos (nombre, descripcion, codigo_curso, profesor_id, creditos) VALUES 
('Matemáticas Avanzadas', 'Curso de matemáticas para nivel avanzado', 'MAT-001', 1, 4),
('Historia Universal', 'Estudio de la historia mundial', 'HIS-001', 1, 3),
('Ciencias Naturales', 'Introducción a las ciencias naturales', 'CIE-001', 1, 3);

-- Insertar algunos recursos de biblioteca
INSERT IGNORE INTO biblioteca_recursos (titulo, descripcion, autor, categoria, tipo_archivo, ruta_archivo, tamaño_archivo, etiquetas) VALUES 
('Álgebra Lineal Básica', 'Libro introductorio de álgebra lineal', 'Dr. Juan Pérez', 'libros', 'PDF', '/uploads/algebra_lineal.pdf', 2048000, '["matemáticas", "álgebra", "educación"]'),
('Historia de México', 'Documento sobre la historia mexicana', 'Prof. María García', 'documentos', 'DOCX', '/uploads/historia_mexico.docx', 1024000, '["historia", "méxico", "cultura"]');

-- Insertar algunos eventos de ejemplo
INSERT IGNORE INTO eventos (titulo, descripcion, categoria, fecha_evento, hora_inicio, ubicacion) VALUES 
('Ceremonia de Graduación', 'Ceremonia de graduación de estudiantes', 'academico', '2024-06-15', '10:00:00', 'Auditorio Principal'),
('Torneo de Fútbol', 'Torneo deportivo inter-escolar', 'deportivo', '2024-03-20', '14:00:00', 'Cancha Deportiva'),
('Festival Cultural', 'Muestra de talentos artísticos', 'cultural', '2024-04-10', '18:00:00', 'Teatro Escolar');

-- =====================================================
-- MENSAJE DE FINALIZACIÓN
-- =====================================================
SELECT '✅ Base de datos EduSync creada exitosamente' as mensaje;
SELECT 'Todas las tablas han sido creadas con sus relaciones correspondientes' as detalle;
SELECT 'Datos de ejemplo insertados correctamente' as datos;
