<?php
/**
 * API DE MENSAJERÍA - EduSync Backend
 * 
 * Este archivo maneja todas las operaciones del sistema de mensajes:
 * - Enviar mensajes entre usuarios
 * - Listar mensajes recibidos/enviados
 * - Marcar como leído/no leído
 * - Archivar mensajes
 * - Buscar mensajes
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
 * Clase MensajesAPI - Manejo del sistema de mensajería
 */
class MensajesAPI {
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
            error_log("❌ MensajesAPI Error: " . $e->getMessage());
            $this->sendResponse(500, ['error' => 'Error interno del servidor']);
        }
    }
    
    /**
     * Manejar solicitudes GET
     */
    private function handleGet($endpoint, $id) {
        switch ($endpoint) {
            case 'bandeja-entrada':
                $this->getBandejaEntrada();
                break;
            case 'enviados':
                $this->getMensajesEnviados();
                break;
            case 'mensaje':
                $this->getMensajeById($id);
                break;
            case 'no-leidos':
                $this->getMensajesNoLeidos();
                break;
            case 'archivados':
                $this->getMensajesArchivados();
                break;
            case 'buscar':
                $this->buscarMensajes();
                break;
            case 'contactos':
                $this->getContactos();
                break;
            case 'estadisticas':
                $this->getEstadisticas();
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
            case 'enviar':
                $this->enviarMensaje($input);
                break;
            case 'marcar-leido':
                $this->marcarComoLeido($input);
                break;
            case 'archivar':
                $this->archivarMensaje($input);
                break;
            case 'marcar-importante':
                $this->marcarImportante($input);
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Obtener bandeja de entrada
     */
    private function getBandejaEntrada() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $page = max(1, intval($_GET['page'] ?? 1));
        $limit = min(50, max(1, intval($_GET['limit'] ?? 20)));
        $offset = ($page - 1) * $limit;
        
        $query = "
            SELECT 
                m.id,
                m.asunto,
                m.contenido,
                m.fecha_envio,
                m.fecha_lectura,
                m.leido,
                m.importante,
                m.archivado,
                u.nombre as remitente_nombre,
                u.email as remitente_email,
                u.avatar as remitente_avatar
            FROM mensajes m
            JOIN usuarios u ON m.remitente_id = u.id
            WHERE m.destinatario_id = ? 
            AND m.eliminado_destinatario = 0
            ORDER BY m.importante DESC, m.fecha_envio DESC
            LIMIT ? OFFSET ?
        ";
        
        $mensajes = $this->db->select($query, [$user['user_id'], $limit, $offset]);
        
        // Contar total
        $count_query = "
            SELECT COUNT(*) as total
            FROM mensajes 
            WHERE destinatario_id = ? AND eliminado_destinatario = 0
        ";
        $total_result = $this->db->select($count_query, [$user['user_id']]);
        $total = $total_result[0]['total'];
        
        if ($mensajes !== false) {
            // Procesar mensajes
            foreach ($mensajes as &$mensaje) {
                $mensaje['fecha_envio_formateada'] = $this->formatearFecha($mensaje['fecha_envio']);
                $mensaje['contenido_preview'] = substr(strip_tags($mensaje['contenido']), 0, 100) . '...';
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'mensajes' => $mensajes,
                'pagination' => [
                    'current_page' => $page,
                    'per_page' => $limit,
                    'total' => $total,
                    'total_pages' => ceil($total / $limit)
                ]
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener mensajes']);
        }
    }
    
    /**
     * Obtener mensajes enviados
     */
    private function getMensajesEnviados() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $page = max(1, intval($_GET['page'] ?? 1));
        $limit = min(50, max(1, intval($_GET['limit'] ?? 20)));
        $offset = ($page - 1) * $limit;
        
        $query = "
            SELECT 
                m.id,
                m.asunto,
                m.contenido,
                m.fecha_envio,
                m.fecha_lectura,
                m.leido,
                u.nombre as destinatario_nombre,
                u.email as destinatario_email
            FROM mensajes m
            JOIN usuarios u ON m.destinatario_id = u.id
            WHERE m.remitente_id = ? 
            AND m.eliminado_remitente = 0
            ORDER BY m.fecha_envio DESC
            LIMIT ? OFFSET ?
        ";
        
        $mensajes = $this->db->select($query, [$user['user_id'], $limit, $offset]);
        
        if ($mensajes !== false) {
            foreach ($mensajes as &$mensaje) {
                $mensaje['fecha_envio_formateada'] = $this->formatearFecha($mensaje['fecha_envio']);
                $mensaje['estado_lectura'] = $mensaje['leido'] ? 'Leído' : 'No leído';
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'mensajes_enviados' => $mensajes
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener mensajes enviados']);
        }
    }
    
    /**
     * Obtener mensaje específico por ID
     */
    private function getMensajeById($id) {
        $user = $this->getCurrentUser();
        
        if (!$user || !$id) {
            $this->sendResponse(401, ['error' => 'No autorizado o ID inválido']);
            return;
        }
        
        $query = "
            SELECT 
                m.*,
                ur.nombre as remitente_nombre,
                ur.email as remitente_email,
                ur.avatar as remitente_avatar,
                ud.nombre as destinatario_nombre,
                ud.email as destinatario_email
            FROM mensajes m
            JOIN usuarios ur ON m.remitente_id = ur.id
            JOIN usuarios ud ON m.destinatario_id = ud.id
            WHERE m.id = ? 
            AND (m.remitente_id = ? OR m.destinatario_id = ?)
            AND (
                (m.remitente_id = ? AND m.eliminado_remitente = 0) OR
                (m.destinatario_id = ? AND m.eliminado_destinatario = 0)
            )
        ";
        
        $mensajes = $this->db->select($query, [
            $id, $user['user_id'], $user['user_id'], 
            $user['user_id'], $user['user_id']
        ]);
        
        if (empty($mensajes)) {
            $this->sendResponse(404, ['error' => 'Mensaje no encontrado']);
            return;
        }
        
        $mensaje = $mensajes[0];
        
        // Si es el destinatario y no ha leído el mensaje, marcarlo como leído
        if ($mensaje['destinatario_id'] == $user['user_id'] && !$mensaje['leido']) {
            $this->db->update(
                "UPDATE mensajes SET leido = 1, fecha_lectura = NOW() WHERE id = ?",
                [$id]
            );
            $mensaje['leido'] = true;
            $mensaje['fecha_lectura'] = date('Y-m-d H:i:s');
        }
        
        $mensaje['fecha_envio_formateada'] = $this->formatearFecha($mensaje['fecha_envio']);
        
        $this->sendResponse(200, [
            'success' => true,
            'mensaje' => $mensaje
        ]);
    }
    
    /**
     * Obtener mensajes no leídos
     */
    private function getMensajesNoLeidos() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $query = "
            SELECT 
                m.id,
                m.asunto,
                m.fecha_envio,
                u.nombre as remitente_nombre
            FROM mensajes m
            JOIN usuarios u ON m.remitente_id = u.id
            WHERE m.destinatario_id = ? 
            AND m.leido = 0 
            AND m.eliminado_destinatario = 0
            ORDER BY m.fecha_envio DESC
            LIMIT 10
        ";
        
        $mensajes = $this->db->select($query, [$user['user_id']]);
        
        if ($mensajes !== false) {
            $this->sendResponse(200, [
                'success' => true,
                'mensajes_no_leidos' => $mensajes,
                'total_no_leidos' => count($mensajes)
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener mensajes no leídos']);
        }
    }
    
    /**
     * Enviar nuevo mensaje
     */
    private function enviarMensaje($data) {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        // Validar datos requeridos
        if (!isset($data['destinatario_id']) || !isset($data['asunto']) || !isset($data['contenido'])) {
            $this->sendResponse(400, ['error' => 'Destinatario, asunto y contenido son requeridos']);
            return;
        }
        
        $destinatario_id = $data['destinatario_id'];
        $asunto = trim($data['asunto']);
        $contenido = trim($data['contenido']);
        
        // Validar que el destinatario existe
        $destinatario_query = "SELECT id, nombre FROM usuarios WHERE id = ? AND estado = 'activo'";
        $destinatarios = $this->db->select($destinatario_query, [$destinatario_id]);
        
        if (empty($destinatarios)) {
            $this->sendResponse(404, ['error' => 'Destinatario no encontrado']);
            return;
        }
        
        // Insertar mensaje
        $mensaje_id = $this->db->insert(
            "INSERT INTO mensajes (remitente_id, destinatario_id, asunto, contenido, fecha_envio) 
             VALUES (?, ?, ?, ?, NOW())",
            [$user['user_id'], $destinatario_id, $asunto, $contenido]
        );
        
        if ($mensaje_id) {
            $this->sendResponse(201, [
                'success' => true,
                'message' => 'Mensaje enviado exitosamente',
                'mensaje_id' => $mensaje_id,
                'destinatario' => $destinatarios[0]['nombre']
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al enviar mensaje']);
        }
    }
    
    /**
     * Marcar mensaje como leído
     */
    private function marcarComoLeido($data) {
        $user = $this->getCurrentUser();
        
        if (!$user || !isset($data['mensaje_id'])) {
            $this->sendResponse(400, ['error' => 'ID de mensaje requerido']);
            return;
        }
        
        $updated = $this->db->update(
            "UPDATE mensajes SET leido = 1, fecha_lectura = NOW() 
             WHERE id = ? AND destinatario_id = ?",
            [$data['mensaje_id'], $user['user_id']]
        );
        
        if ($updated) {
            $this->sendResponse(200, [
                'success' => true,
                'message' => 'Mensaje marcado como leído'
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al marcar mensaje']);
        }
    }
    
    /**
     * Archivar mensaje
     */
    private function archivarMensaje($data) {
        $user = $this->getCurrentUser();
        
        if (!$user || !isset($data['mensaje_id'])) {
            $this->sendResponse(400, ['error' => 'ID de mensaje requerido']);
            return;
        }
        
        $archivar = $data['archivar'] ?? true;
        
        $updated = $this->db->update(
            "UPDATE mensajes SET archivado = ? 
             WHERE id = ? AND destinatario_id = ?",
            [$archivar ? 1 : 0, $data['mensaje_id'], $user['user_id']]
        );
        
        if ($updated) {
            $action = $archivar ? 'archivado' : 'desarchivado';
            $this->sendResponse(200, [
                'success' => true,
                'message' => "Mensaje {$action} exitosamente"
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al archivar mensaje']);
        }
    }
    
    /**
     * Buscar mensajes
     */
    private function buscarMensajes() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $query_text = $_GET['q'] ?? '';
        
        if (empty($query_text)) {
            $this->sendResponse(400, ['error' => 'Término de búsqueda requerido']);
            return;
        }
        
        $search_term = '%' . $query_text . '%';
        
        $query = "
            SELECT 
                m.id,
                m.asunto,
                m.contenido,
                m.fecha_envio,
                m.leido,
                u.nombre as remitente_nombre,
                'recibido' as tipo
            FROM mensajes m
            JOIN usuarios u ON m.remitente_id = u.id
            WHERE m.destinatario_id = ? 
            AND m.eliminado_destinatario = 0
            AND (m.asunto LIKE ? OR m.contenido LIKE ?)
            
            UNION
            
            SELECT 
                m.id,
                m.asunto,
                m.contenido,
                m.fecha_envio,
                m.leido,
                u.nombre as destinatario_nombre,
                'enviado' as tipo
            FROM mensajes m
            JOIN usuarios u ON m.destinatario_id = u.id
            WHERE m.remitente_id = ? 
            AND m.eliminado_remitente = 0
            AND (m.asunto LIKE ? OR m.contenido LIKE ?)
            
            ORDER BY fecha_envio DESC
            LIMIT 20
        ";
        
        $mensajes = $this->db->select($query, [
            $user['user_id'], $search_term, $search_term,
            $user['user_id'], $search_term, $search_term
        ]);
        
        if ($mensajes !== false) {
            foreach ($mensajes as &$mensaje) {
                $mensaje['fecha_envio_formateada'] = $this->formatearFecha($mensaje['fecha_envio']);
                $mensaje['contenido_preview'] = substr(strip_tags($mensaje['contenido']), 0, 100) . '...';
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'mensajes' => $mensajes,
                'query' => $query_text,
                'total' => count($mensajes)
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error en la búsqueda']);
        }
    }
    
    /**
     * Obtener contactos disponibles
     */
    private function getContactos() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $query = "
            SELECT DISTINCT
                u.id,
                u.nombre,
                u.email,
                u.rol,
                u.avatar
            FROM usuarios u
            WHERE u.id != ? AND u.estado = 'activo'
            ORDER BY u.nombre ASC
        ";
        
        $contactos = $this->db->select($query, [$user['user_id']]);
        
        if ($contactos !== false) {
            $this->sendResponse(200, [
                'success' => true,
                'contactos' => $contactos
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener contactos']);
        }
    }
    
    /**
     * Obtener estadísticas de mensajes
     */
    private function getEstadisticas() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $stats_query = "
            SELECT 
                COUNT(CASE WHEN destinatario_id = ? AND eliminado_destinatario = 0 THEN 1 END) as total_recibidos,
                COUNT(CASE WHEN destinatario_id = ? AND leido = 0 AND eliminado_destinatario = 0 THEN 1 END) as no_leidos,
                COUNT(CASE WHEN destinatario_id = ? AND importante = 1 AND eliminado_destinatario = 0 THEN 1 END) as importantes,
                COUNT(CASE WHEN destinatario_id = ? AND archivado = 1 AND eliminado_destinatario = 0 THEN 1 END) as archivados,
                COUNT(CASE WHEN remitente_id = ? AND eliminado_remitente = 0 THEN 1 END) as total_enviados
            FROM mensajes
            WHERE (destinatario_id = ? OR remitente_id = ?)
        ";
        
        $stats = $this->db->select($stats_query, [
            $user['user_id'], $user['user_id'], $user['user_id'], 
            $user['user_id'], $user['user_id'], $user['user_id'], $user['user_id']
        ]);
        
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
     * Formatear fecha para mostrar
     */
    private function formatearFecha($fecha) {
        $timestamp = strtotime($fecha);
        $now = time();
        $diff = $now - $timestamp;
        
        if ($diff < 60) {
            return 'Hace un momento';
        } elseif ($diff < 3600) {
            $minutes = floor($diff / 60);
            return "Hace {$minutes} minuto" . ($minutes > 1 ? 's' : '');
        } elseif ($diff < 86400) {
            $hours = floor($diff / 3600);
            return "Hace {$hours} hora" . ($hours > 1 ? 's' : '');
        } elseif ($diff < 604800) {
            $days = floor($diff / 86400);
            return "Hace {$days} día" . ($days > 1 ? 's' : '');
        } else {
            return date('d/m/Y H:i', $timestamp);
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
    
    $mensajes_api = new MensajesAPI();
    $mensajes_api->handleRequest($method, $endpoint, $id);
    
} catch (Exception $e) {
    error_log("❌ MensajesAPI Fatal Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'error' => 'Error interno del servidor',
        'code' => 'INTERNAL_ERROR'
    ], JSON_UNESCAPED_UNICODE);
}
?>
