<?php
/**
 * API DE EVENTOS ESCOLARES - EduSync Backend
 * 
 * Este archivo maneja todas las operaciones relacionadas con eventos:
 * - Listar eventos disponibles
 * - Crear nuevos eventos
 * - Inscribirse en eventos
 * - Gestionar participantes
 * - Filtrar por categoría y fecha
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
 * Clase EventosAPI - Manejo de eventos escolares
 */
class EventosAPI {
    private $db;
    
    /**
     * Constructor - Inicializa la conexión a base de datos
     */
    public function __construct() {
        $this->db = getDatabase();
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
            error_log("❌ EventosAPI Error: " . $e->getMessage());
            $this->sendResponse(500, ['error' => 'Error interno del servidor']);
        }
    }
    
    /**
     * Manejar solicitudes GET
     */
    private function handleGet($endpoint, $id) {
        switch ($endpoint) {
            case 'eventos':
                if ($id) {
                    $this->getEventoById($id);
                } else {
                    $this->getAllEventos();
                }
                break;
            case 'proximos':
                $this->getProximosEventos();
                break;
            case 'mis-eventos':
                $this->getMisEventos();
                break;
            case 'calendario':
                $this->getCalendarioEventos();
                break;
            case 'categorias':
                $this->getCategorias();
                break;
            case 'participantes':
                $this->getParticipantes($id);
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
            case 'crear':
                $this->crearEvento($input);
                break;
            case 'inscribirse':
                $this->inscribirseEvento($input);
                break;
            case 'cancelar-inscripcion':
                $this->cancelarInscripcion($input);
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Obtener todos los eventos con filtros
     */
    private function getAllEventos() {
        // Parámetros de filtro
        $categoria = $_GET['categoria'] ?? null;
        $mes = $_GET['mes'] ?? null;
        $año = $_GET['año'] ?? date('Y');
        $estado = $_GET['estado'] ?? 'programado';
        $page = max(1, intval($_GET['page'] ?? 1));
        $limit = min(50, max(1, intval($_GET['limit'] ?? 10)));
        $offset = ($page - 1) * $limit;
        
        // Construir consulta
        $where_conditions = ["e.estado = ?"];
        $params = [$estado];
        
        if ($categoria) {
            $where_conditions[] = "e.categoria = ?";
            $params[] = $categoria;
        }
        
        if ($mes) {
            $where_conditions[] = "MONTH(e.fecha_evento) = ?";
            $params[] = $mes;
        }
        
        $where_conditions[] = "YEAR(e.fecha_evento) = ?";
        $params[] = $año;
        
        $where_clause = implode(' AND ', $where_conditions);
        
        $query = "
            SELECT 
                e.id,
                e.titulo,
                e.descripcion,
                e.categoria,
                e.fecha_evento,
                e.hora_inicio,
                e.hora_fin,
                e.ubicacion,
                e.capacidad_maxima,
                e.participantes_actuales,
                e.imagen_evento,
                e.requiere_inscripcion,
                e.estado,
                u.nombre as organizador_nombre,
                COUNT(pe.id) as total_inscritos
            FROM eventos e
            LEFT JOIN usuarios u ON e.organizador_id = u.id
            LEFT JOIN participantes_eventos pe ON e.id = pe.evento_id AND pe.estado = 'inscrito'
            WHERE {$where_clause}
            GROUP BY e.id
            ORDER BY e.fecha_evento ASC, e.hora_inicio ASC
            LIMIT ? OFFSET ?
        ";
        
        $params[] = $limit;
        $params[] = $offset;
        
        $eventos = $this->db->select($query, $params);
        
        // Contar total
        $count_query = "
            SELECT COUNT(*) as total
            FROM eventos e
            WHERE {$where_clause}
        ";
        $count_params = array_slice($params, 0, -2);
        $total_result = $this->db->select($count_query, $count_params);
        $total = $total_result[0]['total'];
        
        if ($eventos !== false) {
            // Agregar información adicional
            foreach ($eventos as &$evento) {
                $evento['cupos_disponibles'] = $evento['capacidad_maxima'] - $evento['total_inscritos'];
                $evento['fecha_formateada'] = date('d/m/Y', strtotime($evento['fecha_evento']));
                $evento['hora_formateada'] = date('H:i', strtotime($evento['hora_inicio']));
                
                // Verificar si el usuario actual está inscrito
                $user = $this->getCurrentUser();
                if ($user) {
                    $inscrito_query = "SELECT id FROM participantes_eventos WHERE evento_id = ? AND usuario_id = ? AND estado = 'inscrito'";
                    $inscrito = $this->db->select($inscrito_query, [$evento['id'], $user['user_id']]);
                    $evento['usuario_inscrito'] = !empty($inscrito);
                }
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'eventos' => $eventos,
                'pagination' => [
                    'current_page' => $page,
                    'per_page' => $limit,
                    'total' => $total,
                    'total_pages' => ceil($total / $limit)
                ]
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener eventos']);
        }
    }
    
    /**
     * Obtener próximos eventos (siguientes 7 días)
     */
    private function getProximosEventos() {
        $query = "
            SELECT 
                e.id,
                e.titulo,
                e.categoria,
                e.fecha_evento,
                e.hora_inicio,
                e.ubicacion,
                e.imagen_evento,
                u.nombre as organizador_nombre
            FROM eventos e
            LEFT JOIN usuarios u ON e.organizador_id = u.id
            WHERE e.estado = 'programado' 
            AND e.fecha_evento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
            ORDER BY e.fecha_evento ASC, e.hora_inicio ASC
            LIMIT 5
        ";
        
        $eventos = $this->db->select($query);
        
        if ($eventos !== false) {
            foreach ($eventos as &$evento) {
                $evento['fecha_formateada'] = date('d/m/Y', strtotime($evento['fecha_evento']));
                $evento['hora_formateada'] = date('H:i', strtotime($evento['hora_inicio']));
                $evento['dias_restantes'] = max(0, (strtotime($evento['fecha_evento']) - strtotime(date('Y-m-d'))) / (60*60*24));
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'proximos_eventos' => $eventos
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener próximos eventos']);
        }
    }
    
    /**
     * Obtener eventos del usuario actual
     */
    private function getMisEventos() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $query = "
            SELECT 
                e.id,
                e.titulo,
                e.descripcion,
                e.categoria,
                e.fecha_evento,
                e.hora_inicio,
                e.hora_fin,
                e.ubicacion,
                e.imagen_evento,
                pe.fecha_inscripcion,
                pe.estado as estado_participacion
            FROM participantes_eventos pe
            JOIN eventos e ON pe.evento_id = e.id
            WHERE pe.usuario_id = ? AND pe.estado IN ('inscrito', 'asistio')
            ORDER BY e.fecha_evento ASC
        ";
        
        $eventos = $this->db->select($query, [$user['user_id']]);
        
        if ($eventos !== false) {
            foreach ($eventos as &$evento) {
                $evento['fecha_formateada'] = date('d/m/Y', strtotime($evento['fecha_evento']));
                $evento['hora_formateada'] = date('H:i', strtotime($evento['hora_inicio']));
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'mis_eventos' => $eventos
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener mis eventos']);
        }
    }
    
    /**
     * Obtener calendario de eventos para un mes específico
     */
    private function getCalendarioEventos() {
        $mes = $_GET['mes'] ?? date('m');
        $año = $_GET['año'] ?? date('Y');
        
        $query = "
            SELECT 
                e.id,
                e.titulo,
                e.categoria,
                e.fecha_evento,
                e.hora_inicio,
                e.ubicacion,
                COUNT(pe.id) as total_participantes
            FROM eventos e
            LEFT JOIN participantes_eventos pe ON e.id = pe.evento_id AND pe.estado = 'inscrito'
            WHERE MONTH(e.fecha_evento) = ? AND YEAR(e.fecha_evento) = ?
            AND e.estado = 'programado'
            GROUP BY e.id
            ORDER BY e.fecha_evento ASC, e.hora_inicio ASC
        ";
        
        $eventos = $this->db->select($query, [$mes, $año]);
        
        if ($eventos !== false) {
            // Agrupar eventos por día
            $calendario = [];
            foreach ($eventos as $evento) {
                $dia = date('j', strtotime($evento['fecha_evento']));
                if (!isset($calendario[$dia])) {
                    $calendario[$dia] = [];
                }
                $calendario[$dia][] = [
                    'id' => $evento['id'],
                    'titulo' => $evento['titulo'],
                    'categoria' => $evento['categoria'],
                    'hora' => date('H:i', strtotime($evento['hora_inicio'])),
                    'ubicacion' => $evento['ubicacion'],
                    'participantes' => $evento['total_participantes']
                ];
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'calendario' => $calendario,
                'mes' => $mes,
                'año' => $año
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener calendario']);
        }
    }
    
    /**
     * Crear nuevo evento
     */
    private function crearEvento($data) {
        $user = $this->getCurrentUser();
        
        if (!$user || !in_array($user['rol'], ['admin', 'profesor'])) {
            $this->sendResponse(403, ['error' => 'Sin permisos para crear eventos']);
            return;
        }
        
        // Validar datos requeridos
        $required_fields = ['titulo', 'categoria', 'fecha_evento', 'hora_inicio'];
        foreach ($required_fields as $field) {
            if (!isset($data[$field]) || empty($data[$field])) {
                $this->sendResponse(400, ['error' => "Campo {$field} es requerido"]);
                return;
            }
        }
        
        $evento_id = $this->db->insert(
            "INSERT INTO eventos 
            (titulo, descripcion, categoria, fecha_evento, hora_inicio, hora_fin, ubicacion, organizador_id, capacidad_maxima, requiere_inscripcion, estado) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'programado')",
            [
                $data['titulo'],
                $data['descripcion'] ?? '',
                $data['categoria'],
                $data['fecha_evento'],
                $data['hora_inicio'],
                $data['hora_fin'] ?? null,
                $data['ubicacion'] ?? '',
                $user['user_id'],
                $data['capacidad_maxima'] ?? 50,
                $data['requiere_inscripcion'] ?? false
            ]
        );
        
        if ($evento_id) {
            $this->sendResponse(201, [
                'success' => true,
                'message' => 'Evento creado exitosamente',
                'evento_id' => $evento_id
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al crear evento']);
        }
    }
    
    /**
     * Inscribirse en evento
     */
    private function inscribirseEvento($data) {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        if (!isset($data['evento_id'])) {
            $this->sendResponse(400, ['error' => 'ID del evento requerido']);
            return;
        }
        
        $evento_id = $data['evento_id'];
        $usuario_id = $user['user_id'];
        
        // Verificar que el evento existe
        $evento_query = "SELECT id, titulo, capacidad_maxima, participantes_actuales, requiere_inscripcion FROM eventos WHERE id = ? AND estado = 'programado'";
        $eventos = $this->db->select($evento_query, [$evento_id]);
        
        if (empty($eventos)) {
            $this->sendResponse(404, ['error' => 'Evento no encontrado']);
            return;
        }
        
        $evento = $eventos[0];
        
        // Verificar si ya está inscrito
        $inscrito_query = "SELECT id FROM participantes_eventos WHERE evento_id = ? AND usuario_id = ?";
        $inscrito = $this->db->select($inscrito_query, [$evento_id, $usuario_id]);
        
        if (!empty($inscrito)) {
            $this->sendResponse(409, ['error' => 'Ya estás inscrito en este evento']);
            return;
        }
        
        // Verificar capacidad
        if ($evento['participantes_actuales'] >= $evento['capacidad_maxima']) {
            $this->sendResponse(409, ['error' => 'Evento lleno']);
            return;
        }
        
        // Realizar inscripción
        $this->db->beginTransaction();
        
        try {
            // Insertar participación
            $participacion_id = $this->db->insert(
                "INSERT INTO participantes_eventos (evento_id, usuario_id, fecha_inscripcion, estado) VALUES (?, ?, NOW(), 'inscrito')",
                [$evento_id, $usuario_id]
            );
            
            // Actualizar contador de participantes
            $this->db->update(
                "UPDATE eventos SET participantes_actuales = participantes_actuales + 1 WHERE id = ?",
                [$evento_id]
            );
            
            $this->db->commit();
            
            $this->sendResponse(201, [
                'success' => true,
                'message' => 'Inscripción exitosa',
                'evento_titulo' => $evento['titulo']
            ]);
            
        } catch (Exception $e) {
            $this->db->rollback();
            $this->sendResponse(500, ['error' => 'Error al procesar inscripción']);
        }
    }
    
    /**
     * Obtener categorías de eventos
     */
    private function getCategorias() {
        $query = "
            SELECT 
                categoria,
                COUNT(*) as total_eventos,
                COUNT(CASE WHEN fecha_evento >= CURDATE() THEN 1 END) as eventos_futuros
            FROM eventos 
            WHERE estado = 'programado'
            GROUP BY categoria
            ORDER BY total_eventos DESC
        ";
        
        $categorias = $this->db->select($query);
        
        if ($categorias !== false) {
            $this->sendResponse(200, [
                'success' => true,
                'categorias' => $categorias
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener categorías']);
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
    
    $eventos_api = new EventosAPI();
    $eventos_api->handleRequest($method, $endpoint, $id);
    
} catch (Exception $e) {
    error_log("❌ EventosAPI Fatal Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'error' => 'Error interno del servidor',
        'code' => 'INTERNAL_ERROR'
    ], JSON_UNESCAPED_UNICODE);
}
?>
