<?php
/**
 * API DE BIBLIOTECA DIGITAL - EduSync Backend
 * 
 * Este archivo maneja todas las operaciones de la biblioteca digital:
 * - Listar recursos disponibles
 * - Buscar recursos por título, autor, categoría
 * - Subir nuevos recursos
 * - Descargar recursos
 * - Gestionar favoritos
 * - Calificar recursos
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
 * Clase BibliotecaAPI - Manejo de biblioteca digital
 */
class BibliotecaAPI {
    private $db;
    private $upload_path = '../uploads/biblioteca/';
    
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
            error_log("❌ BibliotecaAPI Error: " . $e->getMessage());
            $this->sendResponse(500, ['error' => 'Error interno del servidor']);
        }
    }
    
    /**
     * Manejar solicitudes GET
     */
    private function handleGet($endpoint, $id) {
        switch ($endpoint) {
            case 'recursos':
                if ($id) {
                    $this->getRecursoById($id);
                } else {
                    $this->getAllRecursos();
                }
                break;
            case 'search':
                $this->searchRecursos();
                break;
            case 'categorias':
                $this->getCategorias();
                break;
            case 'destacados':
                $this->getRecursosDestacados();
                break;
            case 'mis-favoritos':
                $this->getMisFavoritos();
                break;
            case 'estadisticas':
                $this->getEstadisticas();
                break;
            case 'download':
                $this->downloadRecurso($id);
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
            case 'upload':
                $this->uploadRecurso();
                break;
            case 'toggle-favorito':
                $input = json_decode(file_get_contents('php://input'), true);
                $this->toggleFavorito($input);
                break;
            case 'calificar':
                $input = json_decode(file_get_contents('php://input'), true);
                $this->calificarRecurso($input);
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Obtener todos los recursos con filtros opcionales
     */
    private function getAllRecursos() {
        // Obtener parámetros de filtro de la URL
        $categoria = $_GET['categoria'] ?? null;
        $materia = $_GET['materia'] ?? null;
        $tipo = $_GET['tipo'] ?? null;
        $page = max(1, intval($_GET['page'] ?? 1));
        $limit = min(50, max(1, intval($_GET['limit'] ?? 12)));
        $offset = ($page - 1) * $limit;
        $order = $_GET['order'] ?? 'fecha_subida';
        $direction = $_GET['direction'] ?? 'DESC';
        
        // Construir consulta base
        $where_conditions = ["br.estado = 'activo'"];
        $params = [];
        
        // Agregar filtros
        if ($categoria) {
            $where_conditions[] = "br.categoria = ?";
            $params[] = $categoria;
        }
        
        if ($materia) {
            $where_conditions[] = "br.materia = ?";
            $params[] = $materia;
        }
        
        if ($tipo) {
            $where_conditions[] = "br.tipo_archivo = ?";
            $params[] = strtoupper($tipo);
        }
        
        $where_clause = implode(' AND ', $where_conditions);
        
        // Validar orden
        $valid_orders = ['fecha_subida', 'titulo', 'descargas', 'calificacion_promedio'];
        if (!in_array($order, $valid_orders)) {
            $order = 'fecha_subida';
        }
        
        $valid_directions = ['ASC', 'DESC'];
        if (!in_array(strtoupper($direction), $valid_directions)) {
            $direction = 'DESC';
        }
        
        // Consulta principal
        $query = "
            SELECT 
                br.id,
                br.titulo,
                br.descripcion,
                br.autor,
                br.categoria,
                br.materia,
                br.tipo_archivo,
                br.tamaño_archivo,
                br.descargas,
                br.calificacion_promedio,
                br.total_calificaciones,
                br.etiquetas,
                br.fecha_subida,
                br.destacado,
                u.nombre as subido_por_nombre
            FROM biblioteca_recursos br
            LEFT JOIN usuarios u ON br.subido_por = u.id
            WHERE {$where_clause}
            ORDER BY br.{$order} {$direction}
            LIMIT ? OFFSET ?
        ";
        
        $params[] = $limit;
        $params[] = $offset;
        
        $recursos = $this->db->select($query, $params);
        
        // Consulta para contar total
        $count_query = "
            SELECT COUNT(*) as total
            FROM biblioteca_recursos br
            WHERE {$where_clause}
        ";
        
        $count_params = array_slice($params, 0, -2); // Remover limit y offset
        $total_result = $this->db->select($count_query, $count_params);
        $total = $total_result[0]['total'];
        
        if ($recursos !== false) {
            // Procesar etiquetas JSON
            foreach ($recursos as &$recurso) {
                $recurso['etiquetas'] = json_decode($recurso['etiquetas'] ?? '[]', true);
                $recurso['tamaño_formateado'] = $this->formatFileSize($recurso['tamaño_archivo']);
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'recursos' => $recursos,
                'pagination' => [
                    'current_page' => $page,
                    'per_page' => $limit,
                    'total' => $total,
                    'total_pages' => ceil($total / $limit)
                ]
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener recursos']);
        }
    }
    
    /**
     * Buscar recursos por texto
     */
    private function searchRecursos() {
        $query_text = $_GET['q'] ?? '';
        
        if (empty($query_text)) {
            $this->sendResponse(400, ['error' => 'Parámetro de búsqueda requerido']);
            return;
        }
        
        $search_term = '%' . $query_text . '%';
        
        $query = "
            SELECT 
                br.id,
                br.titulo,
                br.descripcion,
                br.autor,
                br.categoria,
                br.materia,
                br.tipo_archivo,
                br.descargas,
                br.calificacion_promedio,
                br.fecha_subida,
                u.nombre as subido_por_nombre,
                MATCH(br.titulo, br.descripcion, br.autor) AGAINST(? IN NATURAL LANGUAGE MODE) as relevancia
            FROM biblioteca_recursos br
            LEFT JOIN usuarios u ON br.subido_por = u.id
            WHERE br.estado = 'activo' 
            AND (
                br.titulo LIKE ? OR 
                br.descripcion LIKE ? OR 
                br.autor LIKE ? OR
                MATCH(br.titulo, br.descripcion, br.autor) AGAINST(? IN NATURAL LANGUAGE MODE)
            )
            ORDER BY relevancia DESC, br.calificacion_promedio DESC
            LIMIT 20
        ";
        
        $params = [$query_text, $search_term, $search_term, $search_term, $query_text];
        $recursos = $this->db->select($query, $params);
        
        if ($recursos !== false) {
            foreach ($recursos as &$recurso) {
                $recurso['tamaño_formateado'] = $this->formatFileSize($recurso['tamaño_archivo'] ?? 0);
            }
            
            $this->sendResponse(200, [
                'success' => true,
                'recursos' => $recursos,
                'query' => $query_text,
                'total' => count($recursos)
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error en la búsqueda']);
        }
    }
    
    /**
     * Obtener recursos destacados
     */
    private function getRecursosDestacados() {
        $query = "
            SELECT 
                br.id,
                br.titulo,
                br.descripcion,
                br.autor,
                br.categoria,
                br.tipo_archivo,
                br.calificacion_promedio,
                br.descargas,
                u.nombre as subido_por_nombre
            FROM biblioteca_recursos br
            LEFT JOIN usuarios u ON br.subido_por = u.id
            WHERE br.estado = 'activo' AND br.destacado = 1
            ORDER BY br.calificacion_promedio DESC, br.descargas DESC
            LIMIT 6
        ";
        
        $recursos = $this->db->select($query);
        
        if ($recursos !== false) {
            $this->sendResponse(200, [
                'success' => true,
                'recursos_destacados' => $recursos
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener recursos destacados']);
        }
    }
    
    /**
     * Obtener categorías disponibles
     */
    private function getCategorias() {
        $query = "
            SELECT 
                categoria,
                COUNT(*) as total_recursos,
                AVG(calificacion_promedio) as calificacion_promedio
            FROM biblioteca_recursos 
            WHERE estado = 'activo'
            GROUP BY categoria
            ORDER BY total_recursos DESC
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
     * Subir nuevo recurso
     */
    private function uploadRecurso() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        // Validar datos del formulario
        $titulo = $_POST['titulo'] ?? '';
        $descripcion = $_POST['descripcion'] ?? '';
        $autor = $_POST['autor'] ?? '';
        $categoria = $_POST['categoria'] ?? '';
        $materia = $_POST['materia'] ?? 'general';
        $etiquetas = $_POST['etiquetas'] ?? '';
        
        if (empty($titulo) || empty($categoria)) {
            $this->sendResponse(400, ['error' => 'Título y categoría son requeridos']);
            return;
        }
        
        // Validar archivo subido
        if (!isset($_FILES['archivo']) || $_FILES['archivo']['error'] !== UPLOAD_ERR_OK) {
            $this->sendResponse(400, ['error' => 'Error al subir archivo']);
            return;
        }
        
        $file = $_FILES['archivo'];
        $file_extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowed_extensions = ['pdf', 'docx', 'doc', 'pptx', 'ppt', 'mp4', 'mp3', 'jpg', 'jpeg', 'png'];
        
        if (!in_array($file_extension, $allowed_extensions)) {
            $this->sendResponse(400, ['error' => 'Tipo de archivo no permitido']);
            return;
        }
        
        // Generar nombre único para el archivo
        $unique_filename = uniqid() . '_' . time() . '.' . $file_extension;
        $file_path = $this->upload_path . $unique_filename;
        
        // Mover archivo subido
        if (!move_uploaded_file($file['tmp_name'], $file_path)) {
            $this->sendResponse(500, ['error' => 'Error al guardar archivo']);
            return;
        }
        
        // Procesar etiquetas
        $etiquetas_array = array_map('trim', explode(',', $etiquetas));
        $etiquetas_json = json_encode($etiquetas_array);
        
        // Insertar en base de datos
        $recurso_id = $this->db->insert(
            "INSERT INTO biblioteca_recursos 
            (titulo, descripcion, autor, categoria, materia, tipo_archivo, ruta_archivo, tamaño_archivo, etiquetas, subido_por, fecha_subida, estado) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 'activo')",
            [
                $titulo,
                $descripcion,
                $autor,
                $categoria,
                $materia,
                strtoupper($file_extension),
                $unique_filename,
                $file['size'],
                $etiquetas_json,
                $user['user_id']
            ]
        );
        
        if ($recurso_id) {
            $this->sendResponse(201, [
                'success' => true,
                'message' => 'Recurso subido exitosamente',
                'recurso_id' => $recurso_id
            ]);
        } else {
            // Eliminar archivo si falló la inserción
            unlink($file_path);
            $this->sendResponse(500, ['error' => 'Error al guardar recurso en base de datos']);
        }
    }
    
    /**
     * Descargar recurso
     */
    private function downloadRecurso($id) {
        if (!$id) {
            $this->sendResponse(400, ['error' => 'ID del recurso requerido']);
            return;
        }
        
        // Obtener información del recurso
        $query = "SELECT titulo, ruta_archivo, tipo_archivo FROM biblioteca_recursos WHERE id = ? AND estado = 'activo'";
        $recursos = $this->db->select($query, [$id]);
        
        if (empty($recursos)) {
            $this->sendResponse(404, ['error' => 'Recurso no encontrado']);
            return;
        }
        
        $recurso = $recursos[0];
        $file_path = $this->upload_path . $recurso['ruta_archivo'];
        
        if (!file_exists($file_path)) {
            $this->sendResponse(404, ['error' => 'Archivo no encontrado']);
            return;
        }
        
        // Incrementar contador de descargas
        $this->db->update(
            "UPDATE biblioteca_recursos SET descargas = descargas + 1 WHERE id = ?",
            [$id]
        );
        
        // Configurar headers para descarga
        header('Content-Type: application/octet-stream');
        header('Content-Disposition: attachment; filename="' . $recurso['titulo'] . '.' . strtolower($recurso['tipo_archivo']) . '"');
        header('Content-Length: ' . filesize($file_path));
        
        // Enviar archivo
        readfile($file_path);
        exit();
    }
    
    /**
     * Obtener estadísticas de la biblioteca
     */
    private function getEstadisticas() {
        $stats_query = "
            SELECT 
                COUNT(*) as total_recursos,
                SUM(descargas) as total_descargas,
                AVG(calificacion_promedio) as calificacion_promedio_general,
                COUNT(DISTINCT categoria) as total_categorias
            FROM biblioteca_recursos 
            WHERE estado = 'activo'
        ";
        
        $stats = $this->db->select($stats_query);
        
        // Estadísticas por categoría
        $category_stats_query = "
            SELECT 
                categoria,
                COUNT(*) as recursos,
                SUM(descargas) as descargas,
                AVG(calificacion_promedio) as calificacion_promedio
            FROM biblioteca_recursos 
            WHERE estado = 'activo'
            GROUP BY categoria
            ORDER BY recursos DESC
        ";
        
        $category_stats = $this->db->select($category_stats_query);
        
        if ($stats !== false && $category_stats !== false) {
            $this->sendResponse(200, [
                'success' => true,
                'estadisticas_generales' => $stats[0],
                'estadisticas_por_categoria' => $category_stats
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener estadísticas']);
        }
    }
    
    /**
     * Formatear tamaño de archivo
     */
    private function formatFileSize($bytes) {
        if ($bytes == 0) return '0 B';
        
        $units = ['B', 'KB', 'MB', 'GB'];
        $factor = floor(log($bytes, 1024));
        
        return sprintf("%.1f %s", $bytes / pow(1024, $factor), $units[$factor]);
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
    
    $biblioteca_api = new BibliotecaAPI();
    $biblioteca_api->handleRequest($method, $endpoint, $id);
    
} catch (Exception $e) {
    error_log("❌ BibliotecaAPI Fatal Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'error' => 'Error interno del servidor',
        'code' => 'INTERNAL_ERROR'
    ], JSON_UNESCAPED_UNICODE);
}
?>
