<?php
/**
 * API DE CURSOS - EduSync Backend
 * 
 * Este archivo maneja todas las operaciones relacionadas con cursos:
 * - Listar cursos disponibles
 * - Obtener detalles de un curso específico
 * - Inscribir estudiantes en cursos
 * - Gestionar horarios de cursos
 * - Obtener cursos por estudiante
 * 
 * @author EduSync Development Team
 * @version 1.0
 * @since 2024-01-19
 */

// Incluir configuración de base de datos
require_once '../config/database.php';

// Configurar headers para API REST
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

// Manejar preflight requests (CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/**
 * Clase CoursesAPI - Manejo de cursos
 * 
 * Esta clase contiene todos los métodos necesarios para
 * la gestión de cursos en EduSync.
 */
class CoursesAPI {
    private $db;
    
    /**
     * Constructor - Inicializa la conexión a base de datos
     */
    public function __construct() {
        $this->db = getDatabase();
    }
    
    /**
     * Procesar solicitudes de la API
     * 
     * @param string $method Método HTTP
     * @param string $endpoint Endpoint solicitado
     * @param int $id ID del recurso (opcional)
     */
    public function handleRequest($method, $endpoint, $id = null) {
        try {
            switch ($method) {
                case 'GET':
                    $this->handleGet($endpoint, $id);
                    break;
                case 'POST':
                    $this->handlePost($endpoint);
                    break;
                case 'PUT':
                    $this->handlePut($endpoint, $id);
                    break;
                case 'DELETE':
                    $this->handleDelete($endpoint, $id);
                    break;
                default:
                    $this->sendResponse(405, ['error' => 'Método no permitido']);
            }
        } catch (Exception $e) {
            error_log("❌ CoursesAPI Error: " . $e->getMessage());
            $this->sendResponse(500, ['error' => 'Error interno del servidor']);
        }
    }
    
    /**
     * Manejar solicitudes GET
     */
    private function handleGet($endpoint, $id) {
        switch ($endpoint) {
            case 'courses':
                if ($id) {
                    $this->getCourseById($id);
                } else {
                    $this->getAllCourses();
                }
                break;
            case 'my-courses':
                $this->getMyCourses();
                break;
            case 'available-courses':
                $this->getAvailableCourses();
                break;
            case 'course-schedule':
                $this->getCourseSchedule($id);
                break;
            case 'course-students':
                $this->getCourseStudents($id);
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Manejar solicitudes POST
     */
    private function handlePost($endpoint) {
        $input = json_decode(file_get_contents('php://input'), true);
        
        switch ($endpoint) {
            case 'enroll':
                $this->enrollInCourse($input);
                break;
            case 'create-course':
                $this->createCourse($input);
                break;
            case 'add-schedule':
                $this->addSchedule($input);
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Obtener todos los cursos
     */
    private function getAllCourses() {
        $query = "
            SELECT 
                c.id,
                c.nombre,
                c.descripcion,
                c.codigo_curso,
                c.creditos,
                c.semestre,
                c.año_academico,
                c.estado,
                c.fecha_inicio,
                c.fecha_fin,
                c.cupo_maximo,
                c.imagen_curso,
                u.nombre as profesor_nombre,
                COUNT(i.id) as estudiantes_inscritos
            FROM cursos c
            LEFT JOIN usuarios u ON c.profesor_id = u.id
            LEFT JOIN inscripciones i ON c.id = i.curso_id AND i.estado = 'inscrito'
            WHERE c.estado = 'activo'
            GROUP BY c.id
            ORDER BY c.nombre
        ";
        
        $courses = $this->db->select($query);
        
        if ($courses !== false) {
            // Agregar información adicional a cada curso
            foreach ($courses as &$course) {
                $course['cupos_disponibles'] = $course['cupo_maximo'] - $course['estudiantes_inscritos'];
                $course['porcentaje_ocupacion'] = $course['cupo_maximo'] > 0 
                    ? round(($course['estudiantes_inscritos'] / $course['cupo_maximo']) * 100, 2) 
                    : 0;
                
                // Obtener horarios del curso
                $schedule_query = "
                    SELECT dia_semana, hora_inicio, hora_fin, aula, tipo
                    FROM horarios 
                    WHERE curso_id = ? AND activo = 1
                    ORDER BY 
                        CASE dia_semana
                            WHEN 'lunes' THEN 1
                            WHEN 'martes' THEN 2
                            WHEN 'miercoles' THEN 3
                            WHEN 'jueves' THEN 4
                            WHEN 'viernes' THEN 5
                            WHEN 'sabado' THEN 6
                            WHEN 'domingo' THEN 7
                        END,
                        hora_inicio
                ";
                $course['horarios'] = $this->db->select($schedule_query, [$course['id']]);
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'courses' => $courses,
                'total' => count($courses)
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener cursos']);
        }
    }
    
    /**
     * Obtener curso por ID
     */
    private function getCourseById($id) {
        $query = "
            SELECT 
                c.*,
                u.nombre as profesor_nombre,
                u.email as profesor_email,
                COUNT(i.id) as estudiantes_inscritos
            FROM cursos c
            LEFT JOIN usuarios u ON c.profesor_id = u.id
            LEFT JOIN inscripciones i ON c.id = i.curso_id AND i.estado = 'inscrito'
            WHERE c.id = ?
            GROUP BY c.id
        ";
        
        $courses = $this->db->select($query, [$id]);
        
        if (empty($courses)) {
            $this->sendResponse(404, ['error' => 'Curso no encontrado']);
            return;
        }
        
        $course = $courses[0];
        
        // Obtener horarios
        $schedule_query = "
            SELECT dia_semana, hora_inicio, hora_fin, aula, tipo
            FROM horarios 
            WHERE curso_id = ? AND activo = 1
            ORDER BY 
                CASE dia_semana
                    WHEN 'lunes' THEN 1
                    WHEN 'martes' THEN 2
                    WHEN 'miercoles' THEN 3
                    WHEN 'jueves' THEN 4
                    WHEN 'viernes' THEN 5
                    WHEN 'sabado' THEN 6
                    WHEN 'domingo' THEN 7
                END,
                hora_inicio
        ";
        $course['horarios'] = $this->db->select($schedule_query, [$id]);
        
        // Obtener tareas del curso
        $tasks_query = "
            SELECT id, titulo, descripcion, fecha_vencimiento, puntos_maximos, tipo, estado
            FROM tareas 
            WHERE curso_id = ? AND estado = 'publicada'
            ORDER BY fecha_vencimiento ASC
            LIMIT 5
        ";
        $course['tareas_recientes'] = $this->db->select($tasks_query, [$id]);
        
        $course['cupos_disponibles'] = $course['cupo_maximo'] - $course['estudiantes_inscritos'];
        
        $this->sendResponse(200, [
            'success' => true,
            'course' => $course
        ]);
    }
    
    /**
     * Obtener cursos del estudiante actual
     */
    private function getMyCourses() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $query = "
            SELECT 
                c.id,
                c.nombre,
                c.descripcion,
                c.codigo_curso,
                c.creditos,
                c.imagen_curso,
                u.nombre as profesor_nombre,
                i.fecha_inscripcion,
                i.calificacion_final,
                i.asistencia_porcentaje,
                i.estado as estado_inscripcion
            FROM inscripciones i
            JOIN cursos c ON i.curso_id = c.id
            LEFT JOIN usuarios u ON c.profesor_id = u.id
            WHERE i.estudiante_id = ? AND i.estado IN ('inscrito', 'completado')
            ORDER BY i.fecha_inscripcion DESC
        ";
        
        $courses = $this->db->select($query, [$user['user_id']]);
        
        if ($courses !== false) {
            // Agregar información adicional para cada curso
            foreach ($courses as &$course) {
                // Obtener próximas tareas
                $tasks_query = "
                    SELECT t.id, t.titulo, t.fecha_vencimiento, t.tipo, et.estado as entrega_estado
                    FROM tareas t
                    LEFT JOIN entregas_tareas et ON t.id = et.tarea_id AND et.estudiante_id = ?
                    WHERE t.curso_id = ? AND t.estado = 'publicada' AND t.fecha_vencimiento > NOW()
                    ORDER BY t.fecha_vencimiento ASC
                    LIMIT 3
                ";
                $course['proximas_tareas'] = $this->db->select($tasks_query, [$user['user_id'], $course['id']]);
                
                // Obtener próxima clase
                $next_class_query = "
                    SELECT dia_semana, hora_inicio, hora_fin, aula
                    FROM horarios 
                    WHERE curso_id = ? AND activo = 1
                    ORDER BY 
                        CASE 
                            WHEN DAYOFWEEK(NOW()) <= CASE dia_semana
                                WHEN 'lunes' THEN 2
                                WHEN 'martes' THEN 3
                                WHEN 'miercoles' THEN 4
                                WHEN 'jueves' THEN 5
                                WHEN 'viernes' THEN 6
                                WHEN 'sabado' THEN 7
                                WHEN 'domingo' THEN 1
                            END THEN 0
                            ELSE 1
                        END,
                        CASE dia_semana
                            WHEN 'lunes' THEN 2
                            WHEN 'martes' THEN 3
                            WHEN 'miercoles' THEN 4
                            WHEN 'jueves' THEN 5
                            WHEN 'viernes' THEN 6
                            WHEN 'sabado' THEN 7
                            WHEN 'domingo' THEN 1
                        END,
                        hora_inicio
                    LIMIT 1
                ";
                $next_classes = $this->db->select($next_class_query, [$course['id']]);
                $course['proxima_clase'] = !empty($next_classes) ? $next_classes[0] : null;
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'courses' => $courses,
                'total' => count($courses)
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener cursos']);
        }
    }
    
    /**
     * Inscribir estudiante en curso
     */
    private function enrollInCourse($data) {
        $user = $this->getCurrentUser();
        
        if (!$user || $user['rol'] !== 'estudiante') {
            $this->sendResponse(401, ['error' => 'Solo estudiantes pueden inscribirse']);
            return;
        }
        
        if (!isset($data['curso_id'])) {
            $this->sendResponse(400, ['error' => 'ID del curso es requerido']);
            return;
        }
        
        $curso_id = $data['curso_id'];
        $estudiante_id = $user['user_id'];
        
        // Verificar que el curso existe y está activo
        $course_query = "SELECT id, nombre, cupo_maximo FROM cursos WHERE id = ? AND estado = 'activo'";
        $courses = $this->db->select($course_query, [$curso_id]);
        
        if (empty($courses)) {
            $this->sendResponse(404, ['error' => 'Curso no encontrado o inactivo']);
            return;
        }
        
        $course = $courses[0];
        
        // Verificar si ya está inscrito
        $existing_query = "SELECT id FROM inscripciones WHERE estudiante_id = ? AND curso_id = ?";
        $existing = $this->db->select($existing_query, [$estudiante_id, $curso_id]);
        
        if (!empty($existing)) {
            $this->sendResponse(409, ['error' => 'Ya estás inscrito en este curso']);
            return;
        }
        
        // Verificar cupos disponibles
        $enrolled_query = "SELECT COUNT(*) as total FROM inscripciones WHERE curso_id = ? AND estado = 'inscrito'";
        $enrolled = $this->db->select($enrolled_query, [$curso_id]);
        $current_enrollment = $enrolled[0]['total'];
        
        if ($current_enrollment >= $course['cupo_maximo']) {
            $this->sendResponse(409, ['error' => 'No hay cupos disponibles']);
            return;
        }
        
        // Realizar inscripción
        $inscription_id = $this->db->insert(
            "INSERT INTO inscripciones (estudiante_id, curso_id, fecha_inscripcion, estado) VALUES (?, ?, NOW(), 'inscrito')",
            [$estudiante_id, $curso_id]
        );
        
        if ($inscription_id) {
            $this->sendResponse(201, [
                'success' => true,
                'message' => 'Inscripción exitosa',
                'inscription_id' => $inscription_id,
                'course_name' => $course['nombre']
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al procesar inscripción']);
        }
    }
    
    /**
     * Obtener horario de un curso específico
     */
    private function getCourseSchedule($course_id) {
        if (!$course_id) {
            $this->sendResponse(400, ['error' => 'ID del curso es requerido']);
            return;
        }
        
        $query = "
            SELECT 
                h.dia_semana,
                h.hora_inicio,
                h.hora_fin,
                h.aula,
                h.tipo,
                c.nombre as curso_nombre,
                c.codigo_curso,
                u.nombre as profesor_nombre
            FROM horarios h
            JOIN cursos c ON h.curso_id = c.id
            LEFT JOIN usuarios u ON c.profesor_id = u.id
            WHERE h.curso_id = ? AND h.activo = 1
            ORDER BY 
                CASE h.dia_semana
                    WHEN 'lunes' THEN 1
                    WHEN 'martes' THEN 2
                    WHEN 'miercoles' THEN 3
                    WHEN 'jueves' THEN 4
                    WHEN 'viernes' THEN 5
                    WHEN 'sabado' THEN 6
                    WHEN 'domingo' THEN 7
                END,
                h.hora_inicio
        ";
        
        $schedule = $this->db->select($query, [$course_id]);
        
        if ($schedule !== false) {
            $this->sendResponse(200, [
                'success' => true,
                'schedule' => $schedule
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener horario']);
        }
    }
    
    /**
     * Obtener usuario actual desde el token JWT
     */
    private function getCurrentUser() {
        $headers = getallheaders();
        $token = null;
        
        if (isset($headers['Authorization'])) {
            $auth_header = $headers['Authorization'];
            if (preg_match('/Bearer\s+(.*)$/i', $auth_header, $matches)) {
                $token = $matches[1];
            }
        }
        
        if (!$token) {
            return false;
        }
        
        return $this->verifyJWT($token);
    }
    
    /**
     * Verificar token JWT (método simplificado)
     */
    private function verifyJWT($token) {
        $secret_key = 'EduSync_Secret_Key_2024!@#$%';
        $parts = explode('.', $token);
        
        if (count($parts) !== 3) {
            return false;
        }
        
        [$header, $payload, $signature] = $parts;
        
        // Verificar firma
        $valid_signature = str_replace(['+', '/', '='], ['-', '_', ''], 
            base64_encode(hash_hmac('sha256', $header . "." . $payload, $secret_key, true)));
        
        if ($signature !== $valid_signature) {
            return false;
        }
        
        // Decodificar payload
        $decoded_payload = json_decode(base64_decode(str_replace(['-', '_'], ['+', '/'], $payload)), true);
        
        // Verificar expiración
        if (isset($decoded_payload['exp']) && $decoded_payload['exp'] < time()) {
            return false;
        }
        
        return $decoded_payload;
    }
    
    /**
     * Enviar respuesta JSON
     */
    private function sendResponse($status_code, $data) {
        http_response_code($status_code);
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit();
    }
}

// =====================================================
// PROCESAMIENTO DE LA SOLICITUD
// =====================================================

try {
    // Obtener método HTTP y parámetros
    $method = $_SERVER['REQUEST_METHOD'];
    $request_uri = $_SERVER['REQUEST_URI'];
    
    // Extraer endpoint y ID de la URI
    $path_parts = explode('/', trim($request_uri, '/'));
    $endpoint = $path_parts[count($path_parts) - 1];
    
    // Extraer ID si está presente en la URL
    $id = null;
    if (is_numeric($endpoint)) {
        $id = $endpoint;
        $endpoint = $path_parts[count($path_parts) - 2];
    }
    
    // Crear instancia de la API y procesar solicitud
    $courses_api = new CoursesAPI();
    $courses_api->handleRequest($method, $endpoint, $id);
    
} catch (Exception $e) {
    error_log("❌ CoursesAPI Fatal Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'error' => 'Error interno del servidor',
        'code' => 'INTERNAL_ERROR'
    ], JSON_UNESCAPED_UNICODE);
}
?>
