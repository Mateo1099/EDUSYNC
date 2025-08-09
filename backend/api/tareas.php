<?php
/**
 * API DE TAREAS - EduSync Backend
 * 
 * Este archivo maneja todas las operaciones relacionadas con tareas:
 * - Listar tareas asignadas
 * - Crear nuevas tareas (profesores)
 * - Entregar tareas (estudiantes)
 * - Calificar entregas (profesores)
 * - Obtener estadísticas de tareas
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
 * Clase TareasAPI - Manejo de tareas académicas
 */
class TareasAPI {
    private $db;
    private $upload_path = '../uploads/tareas/';
    
    /**
     * Constructor - Inicializa la conexión a base de datos
     */
    public function __construct() {
        $this->db = getDatabase();
        
        // Crear directorio de uploads si no existe
        if (!file_exists($this->upload_path)) {
            mkdir($this->upload_path, 0755, true);
        }
    }
    
    /**
     * Procesar solicitudes de la API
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
            error_log("❌ TareasAPI Error: " . $e->getMessage());
            $this->sendResponse(500, ['error' => 'Error interno del servidor']);
        }
    }
    
    /**
     * Manejar solicitudes GET
     */
    private function handleGet($endpoint, $id) {
        switch ($endpoint) {
            case 'tareas':
                if ($id) {
                    $this->getTareaById($id);
                } else {
                    $this->getAllTareas();
                }
                break;
            case 'mis-tareas':
                $this->getMisTareas();
                break;
            case 'pendientes':
                $this->getTareasPendientes();
                break;
            case 'entregadas':
                $this->getTareasEntregadas();
                break;
            case 'calificadas':
                $this->getTareasCalificadas();
                break;
            case 'estadisticas':
                $this->getEstadisticas();
                break;
            case 'entregas':
                $this->getEntregas($id);
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Manejar solicitudes POST
     */
    private function handlePost($endpoint) {
        switch ($endpoint) {
            case 'crear':
                $this->crearTarea();
                break;
            case 'entregar':
                $this->entregarTarea();
                break;
            case 'calificar':
                $input = json_decode(file_get_contents('php://input'), true);
                $this->calificarTarea($input);
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Obtener todas las tareas con filtros
     */
    private function getAllTareas() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        // Filtros
        $curso_id = $_GET['curso_id'] ?? null;
        $tipo = $_GET['tipo'] ?? null;
        $estado = $_GET['estado'] ?? null;
        $page = max(1, intval($_GET['page'] ?? 1));
        $limit = min(50, max(1, intval($_GET['limit'] ?? 10)));
        $offset = ($page - 1) * $limit;
        
        // Construir consulta base según el rol
        if ($user['rol'] === 'estudiante') {
            // Para estudiantes: solo tareas de cursos en los que está inscrito
            $base_query = "
                FROM tareas t
                JOIN cursos c ON t.curso_id = c.id
                JOIN inscripciones i ON c.id = i.curso_id AND i.estudiante_id = ?
                LEFT JOIN usuarios u ON t.profesor_id = u.id
                LEFT JOIN entregas_tareas et ON t.id = et.tarea_id AND et.estudiante_id = ?
                WHERE t.estado = 'publicada'
            ";
            $base_params = [$user['user_id'], $user['user_id']];
        } else {
            // Para profesores/admin: todas las tareas
            $base_query = "
                FROM tareas t
                JOIN cursos c ON t.curso_id = c.id
                LEFT JOIN usuarios u ON t.profesor_id = u.id
                WHERE 1=1
            ";
            $base_params = [];
        }
        
        // Agregar filtros
        $where_conditions = [];
        if ($curso_id) {
            $where_conditions[] = "t.curso_id = ?";
            $base_params[] = $curso_id;
        }
        
        if ($tipo) {
            $where_conditions[] = "t.tipo = ?";
            $base_params[] = $tipo;
        }
        
        if ($estado && $user['rol'] !== 'estudiante') {
            $where_conditions[] = "t.estado = ?";
            $base_params[] = $estado;
        }
        
        if (!empty($where_conditions)) {
            $base_query .= " AND " . implode(' AND ', $where_conditions);
        }
        
        // Consulta principal
        $query = "
            SELECT 
                t.id,
                t.titulo,
                t.descripcion,
                t.fecha_asignacion,
                t.fecha_vencimiento,
                t.puntos_maximos,
                t.tipo,
                t.estado,
                t.archivo_adjunto,
                c.nombre as curso_nombre,
                c.codigo_curso,
                u.nombre as profesor_nombre" .
                ($user['rol'] === 'estudiante' ? ",
                et.id as entrega_id,
                et.fecha_entrega,
                et.calificacion,
                et.estado as estado_entrega,
                CASE 
                    WHEN et.id IS NULL THEN 'no_entregada'
                    WHEN et.calificacion IS NULL THEN 'entregada'
                    ELSE 'calificada'
                END as status_entrega" : "") . "
            {$base_query}
            ORDER BY t.fecha_vencimiento ASC
            LIMIT ? OFFSET ?
        ";
        
        $params = array_merge($base_params, [$limit, $offset]);
        $tareas = $this->db->select($query, $params);
        
        // Contar total
        $count_query = "SELECT COUNT(*) as total {$base_query}";
        $total_result = $this->db->select($count_query, $base_params);
        $total = $total_result[0]['total'];
        
        if ($tareas !== false) {
            // Procesar datos adicionales
            foreach ($tareas as &$tarea) {
                $tarea['fecha_vencimiento_formateada'] = date('d/m/Y H:i', strtotime($tarea['fecha_vencimiento']));
                $tarea['dias_restantes'] = max(0, ceil((strtotime($tarea['fecha_vencimiento']) - time()) / (60*60*24)));
                $tarea['vencida'] = strtotime($tarea['fecha_vencimiento']) < time();
                
                // Para profesores: obtener estadísticas de entregas
                if ($user['rol'] !== 'estudiante') {
                    $stats_query = "
                        SELECT 
                            COUNT(*) as total_estudiantes,
                            COUNT(et.id) as total_entregas,
                            COUNT(CASE WHEN et.calificacion IS NOT NULL THEN 1 END) as total_calificadas,
                            AVG(et.calificacion) as promedio_calificacion
                        FROM inscripciones i
                        LEFT JOIN entregas_tareas et ON i.estudiante_id = et.estudiante_id AND et.tarea_id = ?
                        WHERE i.curso_id = ? AND i.estado = 'inscrito'
                    ";
                    $stats = $this->db->select($stats_query, [$tarea['id'], $tarea['curso_id']]);
                    if (!empty($stats)) {
                        $tarea['estadisticas'] = $stats[0];
                    }
                }
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'tareas' => $tareas,
                'pagination' => [
                    'current_page' => $page,
                    'per_page' => $limit,
                    'total' => $total,
                    'total_pages' => ceil($total / $limit)
                ]
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener tareas']);
        }
    }
    
    /**
     * Obtener tareas pendientes del estudiante
     */
    private function getTareasPendientes() {
        $user = $this->getCurrentUser();
        
        if (!$user || $user['rol'] !== 'estudiante') {
            $this->sendResponse(403, ['error' => 'Solo estudiantes pueden ver tareas pendientes']);
            return;
        }
        
        $query = "
            SELECT 
                t.id,
                t.titulo,
                t.descripcion,
                t.fecha_vencimiento,
                t.puntos_maximos,
                t.tipo,
                c.nombre as curso_nombre,
                c.codigo_curso,
                u.nombre as profesor_nombre,
                DATEDIFF(t.fecha_vencimiento, NOW()) as dias_restantes
            FROM tareas t
            JOIN cursos c ON t.curso_id = c.id
            JOIN inscripciones i ON c.id = i.curso_id AND i.estudiante_id = ?
            LEFT JOIN usuarios u ON t.profesor_id = u.id
            LEFT JOIN entregas_tareas et ON t.id = et.tarea_id AND et.estudiante_id = ?
            WHERE t.estado = 'publicada' 
            AND et.id IS NULL 
            AND t.fecha_vencimiento > NOW()
            ORDER BY t.fecha_vencimiento ASC
            LIMIT 10
        ";
        
        $tareas = $this->db->select($query, [$user['user_id'], $user['user_id']]);
        
        if ($tareas !== false) {
            foreach ($tareas as &$tarea) {
                $tarea['fecha_vencimiento_formateada'] = date('d/m/Y H:i', strtotime($tarea['fecha_vencimiento']));
                $tarea['urgente'] = $tarea['dias_restantes'] <= 2;
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'tareas_pendientes' => $tareas
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener tareas pendientes']);
        }
    }
    
    /**
     * Crear nueva tarea
     */
    private function crearTarea() {
        $user = $this->getCurrentUser();
        
        if (!$user || !in_array($user['rol'], ['admin', 'profesor'])) {
            $this->sendResponse(403, ['error' => 'Sin permisos para crear tareas']);
            return;
        }
        
        // Obtener datos del formulario
        $titulo = $_POST['titulo'] ?? '';
        $descripcion = $_POST['descripcion'] ?? '';
        $curso_id = $_POST['curso_id'] ?? '';
        $fecha_vencimiento = $_POST['fecha_vencimiento'] ?? '';
        $puntos_maximos = $_POST['puntos_maximos'] ?? 100;
        $tipo = $_POST['tipo'] ?? 'tarea';
        $instrucciones = $_POST['instrucciones_especiales'] ?? '';
        
        // Validar datos requeridos
        if (empty($titulo) || empty($curso_id) || empty($fecha_vencimiento)) {
            $this->sendResponse(400, ['error' => 'Título, curso y fecha de vencimiento son requeridos']);
            return;
        }
        
        // Manejar archivo adjunto si existe
        $archivo_adjunto = null;
        if (isset($_FILES['archivo']) && $_FILES['archivo']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['archivo'];
            $file_extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            $allowed_extensions = ['pdf', 'docx', 'doc', 'pptx', 'ppt', 'txt', 'zip'];
            
            if (in_array($file_extension, $allowed_extensions)) {
                $unique_filename = uniqid() . '_' . time() . '.' . $file_extension;
                $file_path = $this->upload_path . $unique_filename;
                
                if (move_uploaded_file($file['tmp_name'], $file_path)) {
                    $archivo_adjunto = $unique_filename;
                }
            }
        }
        
        // Insertar tarea
        $tarea_id = $this->db->insert(
            "INSERT INTO tareas 
            (titulo, descripcion, curso_id, profesor_id, fecha_vencimiento, puntos_maximos, tipo, archivo_adjunto, instrucciones_especiales, estado) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'publicada')",
            [
                $titulo,
                $descripcion,
                $curso_id,
                $user['user_id'],
                $fecha_vencimiento,
                $puntos_maximos,
                $tipo,
                $archivo_adjunto,
                $instrucciones
            ]
        );
        
        if ($tarea_id) {
            $this->sendResponse(201, [
                'success' => true,
                'message' => 'Tarea creada exitosamente',
                'tarea_id' => $tarea_id
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al crear tarea']);
        }
    }
    
    /**
     * Entregar tarea
     */
    private function entregarTarea() {
        $user = $this->getCurrentUser();
        
        if (!$user || $user['rol'] !== 'estudiante') {
            $this->sendResponse(403, ['error' => 'Solo estudiantes pueden entregar tareas']);
            return;
        }
        
        $tarea_id = $_POST['tarea_id'] ?? '';
        $comentarios = $_POST['comentarios_estudiante'] ?? '';
        
        if (empty($tarea_id)) {
            $this->sendResponse(400, ['error' => 'ID de tarea requerido']);
            return;
        }
        
        // Verificar que la tarea existe y el estudiante puede entregarla
        $tarea_query = "
            SELECT t.id, t.titulo, t.fecha_vencimiento
            FROM tareas t
            JOIN cursos c ON t.curso_id = c.id
            JOIN inscripciones i ON c.id = i.curso_id AND i.estudiante_id = ?
            WHERE t.id = ? AND t.estado = 'publicada'
        ";
        
        $tareas = $this->db->select($tarea_query, [$user['user_id'], $tarea_id]);
        
        if (empty($tareas)) {
            $this->sendResponse(404, ['error' => 'Tarea no encontrada o no tienes acceso']);
            return;
        }
        
        // Verificar si ya entregó
        $entrega_existente = $this->db->select(
            "SELECT id FROM entregas_tareas WHERE tarea_id = ? AND estudiante_id = ?",
            [$tarea_id, $user['user_id']]
        );
        
        if (!empty($entrega_existente)) {
            $this->sendResponse(409, ['error' => 'Ya has entregado esta tarea']);
            return;
        }
        
        // Manejar archivo de entrega
        $archivo_entrega = null;
        if (isset($_FILES['archivo']) && $_FILES['archivo']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['archivo'];
            $file_extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            $allowed_extensions = ['pdf', 'docx', 'doc', 'pptx', 'ppt', 'txt', 'zip', 'jpg', 'png'];
            
            if (in_array($file_extension, $allowed_extensions)) {
                $unique_filename = 'entrega_' . $tarea_id . '_' . $user['user_id'] . '_' . time() . '.' . $file_extension;
                $file_path = $this->upload_path . $unique_filename;
                
                if (move_uploaded_file($file['tmp_name'], $file_path)) {
                    $archivo_entrega = $unique_filename;
                }
            }
        }
        
        // Determinar estado de la entrega
        $tarea = $tareas[0];
        $estado_entrega = strtotime($tarea['fecha_vencimiento']) < time() ? 'tarde' : 'entregada';
        
        // Insertar entrega
        $entrega_id = $this->db->insert(
            "INSERT INTO entregas_tareas 
            (tarea_id, estudiante_id, archivo_entrega, comentarios_estudiante, estado) 
            VALUES (?, ?, ?, ?, ?)",
            [
                $tarea_id,
                $user['user_id'],
                $archivo_entrega,
                $comentarios,
                $estado_entrega
            ]
        );
        
        if ($entrega_id) {
            $this->sendResponse(201, [
                'success' => true,
                'message' => 'Tarea entregada exitosamente',
                'entrega_id' => $entrega_id,
                'estado' => $estado_entrega
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al entregar tarea']);
        }
    }
    
    /**
     * Calificar tarea
     */
    private function calificarTarea($data) {
        $user = $this->getCurrentUser();
        
        if (!$user || !in_array($user['rol'], ['admin', 'profesor'])) {
            $this->sendResponse(403, ['error' => 'Sin permisos para calificar']);
            return;
        }
        
        if (!isset($data['entrega_id']) || !isset($data['calificacion'])) {
            $this->sendResponse(400, ['error' => 'ID de entrega y calificación son requeridos']);
            return;
        }
        
        $entrega_id = $data['entrega_id'];
        $calificacion = $data['calificacion'];
        $comentarios = $data['comentarios_profesor'] ?? '';
        
        // Validar calificación
        if ($calificacion < 0 || $calificacion > 100) {
            $this->sendResponse(400, ['error' => 'Calificación debe estar entre 0 y 100']);
            return;
        }
        
        // Actualizar entrega
        $updated = $this->db->update(
            "UPDATE entregas_tareas 
            SET calificacion = ?, comentarios_profesor = ?, estado = 'calificada', fecha_calificacion = NOW() 
            WHERE id = ?",
            [$calificacion, $comentarios, $entrega_id]
        );
        
        if ($updated) {
            $this->sendResponse(200, [
                'success' => true,
                'message' => 'Tarea calificada exitosamente'
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al calificar tarea']);
        }
    }
    
    /**
     * Obtener estadísticas de tareas
     */
    private function getEstadisticas() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        if ($user['rol'] === 'estudiante') {
            // Estadísticas para estudiante
            $stats_query = "
                SELECT 
                    COUNT(DISTINCT t.id) as total_tareas,
                    COUNT(DISTINCT et.id) as tareas_entregadas,
                    COUNT(DISTINCT CASE WHEN et.calificacion IS NOT NULL THEN et.id END) as tareas_calificadas,
                    AVG(et.calificacion) as promedio_calificaciones,
                    COUNT(DISTINCT CASE WHEN t.fecha_vencimiento < NOW() AND et.id IS NULL THEN t.id END) as tareas_perdidas
                FROM tareas t
                JOIN cursos c ON t.curso_id = c.id
                JOIN inscripciones i ON c.id = i.curso_id AND i.estudiante_id = ?
                LEFT JOIN entregas_tareas et ON t.id = et.tarea_id AND et.estudiante_id = ?
                WHERE t.estado = 'publicada'
            ";
            
            $stats = $this->db->select($stats_query, [$user['user_id'], $user['user_id']]);
            
        } else {
            // Estadísticas para profesor/admin
            $stats_query = "
                SELECT 
                    COUNT(DISTINCT t.id) as total_tareas_creadas,
                    COUNT(DISTINCT et.id) as total_entregas,
                    COUNT(DISTINCT CASE WHEN et.calificacion IS NOT NULL THEN et.id END) as entregas_calificadas,
                    AVG(et.calificacion) as promedio_general
                FROM tareas t
                LEFT JOIN entregas_tareas et ON t.id = et.tarea_id
                WHERE t.profesor_id = ?
            ";
            
            $stats = $this->db->select($stats_query, [$user['user_id']]);
        }
        
        if ($stats !== false) {
            $this->sendResponse(200, [
                'success' => true,
                'estadisticas' => $stats[0]
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener estadísticas']);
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
     * Verificar token JWT
     */
    private function verifyJWT($token) {
        $secret_key = 'EduSync_Secret_Key_2024!@#$%';
        $parts = explode('.', $token);
        
        if (count($parts) !== 3) {
            return false;
        }
        
        [$header, $payload, $signature] = $parts;
        
        $valid_signature = str_replace(['+', '/', '='], ['-', '_', ''], 
            base64_encode(hash_hmac('sha256', $header . "." . $payload, $secret_key, true)));
        
        if ($signature !== $valid_signature) {
            return false;
        }
        
        $decoded_payload = json_decode(base64_decode(str_replace(['-', '_'], ['+', '/'], $payload)), true);
        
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
    $method = $_SERVER['REQUEST_METHOD'];
    $request_uri = $_SERVER['REQUEST_URI'];
    
    $path_parts = explode('/', trim($request_uri, '/'));
    $endpoint = $path_parts[count($path_parts) - 1];
    
    $id = null;
    if (is_numeric($endpoint)) {
        $id = $endpoint;
        $endpoint = $path_parts[count($path_parts) - 2];
    }
    
    $tareas_api = new TareasAPI();
    $tareas_api->handleRequest($method, $endpoint, $id);
    
} catch (Exception $e) {
    error_log("❌ TareasAPI Fatal Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'error' => 'Error interno del servidor',
        'code' => 'INTERNAL_ERROR'
    ], JSON_UNESCAPED_UNICODE);
}
?>
