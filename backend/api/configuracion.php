<?php
/**
 * API DE CONFIGURACIÓN - EduSync Backend
 * 
 * Este archivo maneja todas las operaciones de configuración:
 * - Obtener configuraciones del usuario
 * - Guardar configuraciones personalizadas
 * - Gestionar sesiones Pomodoro
 * - Configuraciones de gamificación
 * - Estadísticas de uso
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
 * Clase ConfiguracionAPI - Manejo de configuraciones de usuario
 */
class ConfiguracionAPI {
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
            error_log("❌ ConfiguracionAPI Error: " . $e->getMessage());
            $this->sendResponse(500, ['error' => 'Error interno del servidor']);
        }
    }
    
    /**
     * Manejar solicitudes GET
     */
    private function handleGet($endpoint, $id) {
        switch ($endpoint) {
            case 'obtener':
                $this->obtenerConfiguraciones();
                break;
            case 'pomodoro':
                $this->obtenerConfiguracionPomodoro();
                break;
            case 'sesiones-pomodoro':
                $this->obtenerSesionesPomodoro();
                break;
            case 'estadisticas-pomodoro':
                $this->obtenerEstadisticasPomodoro();
                break;
            case 'gamificacion':
                $this->obtenerEstadisticasGamificacion();
                break;
            case 'temas':
                $this->obtenerTemasDisponibles();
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
            case 'guardar':
                $this->guardarConfiguraciones($input);
                break;
            case 'iniciar-pomodoro':
                $this->iniciarSesionPomodoro($input);
                break;
            case 'finalizar-pomodoro':
                $this->finalizarSesionPomodoro($input);
                break;
            case 'reset-configuraciones':
                $this->resetearConfiguraciones();
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Obtener configuraciones del usuario
     */
    private function obtenerConfiguraciones() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $query = "SELECT configuraciones FROM configuraciones_usuario WHERE usuario_id = ?";
        $configs = $this->db->select($query, [$user['user_id']]);
        
        if (!empty($configs)) {
            $configuraciones = json_decode($configs[0]['configuraciones'], true);
        } else {
            // Configuraciones por defecto
            $configuraciones = $this->getConfiguracionesPorDefecto();
            
            // Crear registro de configuraciones por defecto
            $this->db->insert(
                "INSERT INTO configuraciones_usuario (usuario_id, configuraciones) VALUES (?, ?)",
                [$user['user_id'], json_encode($configuraciones)]
            );
        }
        
        $this->sendResponse(200, [
            'success' => true,
            'configuraciones' => $configuraciones
        ]);
    }
    
    /**
     * Guardar configuraciones del usuario
     */
    private function guardarConfiguraciones($data) {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        if (!isset($data['configuraciones'])) {
            $this->sendResponse(400, ['error' => 'Configuraciones requeridas']);
            return;
        }
        
        $configuraciones = $data['configuraciones'];
        
        // Validar estructura de configuraciones
        $configuraciones_validadas = $this->validarConfiguraciones($configuraciones);
        
        // Actualizar o insertar configuraciones
        $existing = $this->db->select(
            "SELECT id FROM configuraciones_usuario WHERE usuario_id = ?",
            [$user['user_id']]
        );
        
        if (!empty($existing)) {
            // Actualizar existente
            $updated = $this->db->update(
                "UPDATE configuraciones_usuario SET configuraciones = ?, fecha_actualizacion = NOW() WHERE usuario_id = ?",
                [json_encode($configuraciones_validadas), $user['user_id']]
            );
        } else {
            // Insertar nuevo
            $updated = $this->db->insert(
                "INSERT INTO configuraciones_usuario (usuario_id, configuraciones) VALUES (?, ?)",
                [$user['user_id'], json_encode($configuraciones_validadas)]
            );
        }
        
        if ($updated) {
            $this->sendResponse(200, [
                'success' => true,
                'message' => 'Configuraciones guardadas exitosamente',
                'configuraciones' => $configuraciones_validadas
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al guardar configuraciones']);
        }
    }
    
    /**
     * Iniciar sesión Pomodoro
     */
    private function iniciarSesionPomodoro($data) {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        $tiempo_trabajo = $data['tiempo_trabajo'] ?? 25;
        $tiempo_descanso_corto = $data['tiempo_descanso_corto'] ?? 5;
        $tiempo_descanso_largo = $data['tiempo_descanso_largo'] ?? 15;
        $tarea_asociada = $data['tarea_asociada'] ?? '';
        
        $sesion_id = $this->db->insert(
            "INSERT INTO sesiones_pomodoro 
            (usuario_id, fecha_sesion, tiempo_trabajo, tiempo_descanso_corto, tiempo_descanso_largo, tarea_asociada) 
            VALUES (?, CURDATE(), ?, ?, ?, ?)",
            [$user['user_id'], $tiempo_trabajo, $tiempo_descanso_corto, $tiempo_descanso_largo, $tarea_asociada]
        );
        
        if ($sesion_id) {
            $this->sendResponse(201, [
                'success' => true,
                'message' => 'Sesión Pomodoro iniciada',
                'sesion_id' => $sesion_id,
                'configuracion' => [
                    'tiempo_trabajo' => $tiempo_trabajo,
                    'tiempo_descanso_corto' => $tiempo_descanso_corto,
                    'tiempo_descanso_largo' => $tiempo_descanso_largo
                ]
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al iniciar sesión Pomodoro']);
        }
    }
    
    /**
     * Finalizar sesión Pomodoro
     */
    private function finalizarSesionPomodoro($data) {
        $user = $this->getCurrentUser();
        
        if (!$user || !isset($data['sesion_id'])) {
            $this->sendResponse(400, ['error' => 'ID de sesión requerido']);
            return;
        }
        
        $sesion_id = $data['sesion_id'];
        $pomodoros_completados = $data['pomodoros_completados'] ?? 0;
        $tiempo_total_estudio = $data['tiempo_total_estudio'] ?? 0;
        $notas = $data['notas'] ?? '';
        
        $updated = $this->db->update(
            "UPDATE sesiones_pomodoro 
            SET pomodoros_completados = ?, tiempo_total_estudio = ?, notas = ? 
            WHERE id = ? AND usuario_id = ?",
            [$pomodoros_completados, $tiempo_total_estudio, $notas, $sesion_id, $user['user_id']]
        );
        
        if ($updated) {
            $this->sendResponse(200, [
                'success' => true,
                'message' => 'Sesión Pomodoro finalizada',
                'estadisticas' => [
                    'pomodoros_completados' => $pomodoros_completados,
                    'tiempo_total_minutos' => $tiempo_total_estudio
                ]
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al finalizar sesión']);
        }
    }
    
    /**
     * Obtener estadísticas Pomodoro
     */
    private function obtenerEstadisticasPomodoro() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        // Estadísticas generales
        $stats_query = "
            SELECT 
                COUNT(*) as total_sesiones,
                SUM(pomodoros_completados) as total_pomodoros,
                SUM(tiempo_total_estudio) as tiempo_total_minutos,
                AVG(pomodoros_completados) as promedio_pomodoros_sesion,
                MAX(pomodoros_completados) as record_pomodoros
            FROM sesiones_pomodoro 
            WHERE usuario_id = ?
        ";
        
        $stats = $this->db->select($stats_query, [$user['user_id']]);
        
        // Estadísticas por semana (últimas 4 semanas)
        $weekly_query = "
            SELECT 
                WEEK(fecha_sesion) as semana,
                YEAR(fecha_sesion) as año,
                COUNT(*) as sesiones,
                SUM(pomodoros_completados) as pomodoros,
                SUM(tiempo_total_estudio) as minutos
            FROM sesiones_pomodoro 
            WHERE usuario_id = ? AND fecha_sesion >= DATE_SUB(CURDATE(), INTERVAL 4 WEEK)
            GROUP BY YEAR(fecha_sesion), WEEK(fecha_sesion)
            ORDER BY año DESC, semana DESC
        ";
        
        $weekly_stats = $this->db->select($weekly_query, [$user['user_id']]);
        
        // Sesiones recientes
        $recent_query = "
            SELECT fecha_sesion, pomodoros_completados, tiempo_total_estudio, tarea_asociada
            FROM sesiones_pomodoro 
            WHERE usuario_id = ?
            ORDER BY fecha_sesion DESC, created_at DESC
            LIMIT 10
        ";
        
        $recent_sessions = $this->db->select($recent_query, [$user['user_id']]);
        
        if ($stats !== false) {
            $estadisticas = $stats[0];
            $estadisticas['tiempo_total_horas'] = round($estadisticas['tiempo_total_minutos'] / 60, 2);
            
            $this->sendResponse(200, [
                'success' => true,
                'estadisticas_generales' => $estadisticas,
                'estadisticas_semanales' => $weekly_stats,
                'sesiones_recientes' => $recent_sessions
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener estadísticas']);
        }
    }
    
    /**
     * Obtener estadísticas de gamificación
     */
    private function obtenerEstadisticasGamificacion() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, ['error' => 'No autorizado']);
            return;
        }
        
        // Calcular puntos basados en actividades
        $puntos_query = "
            SELECT 
                (SELECT COUNT(*) * 10 FROM entregas_tareas et 
                 JOIN tareas t ON et.tarea_id = t.id 
                 WHERE et.estudiante_id = ?) as puntos_tareas,
                (SELECT SUM(pomodoros_completados) * 5 FROM sesiones_pomodoro WHERE usuario_id = ?) as puntos_pomodoro,
                (SELECT COUNT(*) * 3 FROM participantes_eventos WHERE usuario_id = ? AND estado = 'asistio') as puntos_eventos,
                (SELECT COUNT(*) * 2 FROM biblioteca_recursos WHERE subido_por = ?) as puntos_recursos
        ";
        
        $puntos = $this->db->select($puntos_query, [
            $user['user_id'], $user['user_id'], $user['user_id'], $user['user_id']
        ]);
        
        if (!empty($puntos)) {
            $stats = $puntos[0];
            $total_puntos = ($stats['puntos_tareas'] ?? 0) + 
                           ($stats['puntos_pomodoro'] ?? 0) + 
                           ($stats['puntos_eventos'] ?? 0) + 
                           ($stats['puntos_recursos'] ?? 0);
            
            // Determinar nivel basado en puntos
            $nivel = $this->calcularNivel($total_puntos);
            
            // Logros desbloqueados
            $logros = $this->calcularLogros($user['user_id']);
            
            $this->sendResponse(200, [
                'success' => true,
                'gamificacion' => [
                    'puntos_total' => $total_puntos,
                    'nivel' => $nivel,
                    'puntos_por_categoria' => $stats,
                    'logros' => $logros,
                    'progreso_siguiente_nivel' => $this->calcularProgresoNivel($total_puntos)
                ]
            ]);
        } else {
            $this->sendResponse(500, ['error' => 'Error al obtener estadísticas de gamificación']);
        }
    }
    
    /**
     * Obtener temas disponibles
     */
    private function obtenerTemasDisponibles() {
        $temas = [
            'claro' => [
                'nombre' => 'Modo Claro',
                'descripcion' => 'Tema claro y limpio para uso diurno',
                'colores' => ['#ffffff', '#f8f9fa', '#007bff']
            ],
            'oscuro' => [
                'nombre' => 'Modo Oscuro',
                'descripcion' => 'Tema oscuro para reducir fatiga visual',
                'colores' => ['#1a1a1a', '#2d3748', '#4299e1']
            ],
            'alto-contraste' => [
                'nombre' => 'Alto Contraste',
                'descripcion' => 'Tema con alto contraste para accesibilidad',
                'colores' => ['#000000', '#ffffff', '#ffff00']
            ],
            'azul-academico' => [
                'nombre' => 'Azul Académico',
                'descripcion' => 'Tema azul profesional para entornos educativos',
                'colores' => ['#f0f8ff', '#e6f3ff', '#0066cc']
            ]
        ];
        
        $this->sendResponse(200, [
            'success' => true,
            'temas' => $temas
        ]);
    }
    
    /**
     * Configuraciones por defecto
     */
    private function getConfiguracionesPorDefecto() {
        return [
            'apariencia' => [
                'tema' => 'claro',
                'tamaño_fuente' => 'mediano',
                'idioma' => 'es'
            ],
            'accesibilidad' => [
                'alto_contraste' => false,
                'lector_pantalla' => false,
                'navegacion_teclado' => false,
                'animaciones_reducidas' => false
            ],
            'notificaciones' => [
                'email' => true,
                'push' => true,
                'sonido' => true,
                'tareas' => true,
                'eventos' => true,
                'mensajes' => true
            ],
            'pomodoro' => [
                'tiempo_trabajo' => 25,
                'tiempo_descanso_corto' => 5,
                'tiempo_descanso_largo' => 15,
                'ciclos_descanso_largo' => 4,
                'sonido_notificacion' => true,
                'sonido_ambiente' => 'ninguno'
            ],
            'gamificacion' => [
                'habilitada' => true,
                'mostrar_puntos' => true,
                'mostrar_logros' => true,
                'tabla_clasificacion' => true
            ],
            'privacidad' => [
                'perfil_publico' => false,
                'mostrar_actividad' => true,
                'compartir_estadisticas' => false
            ]
        ];
    }
    
    /**
     * Validar configuraciones
     */
    private function validarConfiguraciones($config) {
        $default = $this->getConfiguracionesPorDefecto();
        
        // Merge con configuraciones por defecto para asegurar estructura
        return array_merge_recursive($default, $config);
    }
    
    /**
     * Calcular nivel basado en puntos
     */
    private function calcularNivel($puntos) {
        $niveles = [
            1 => 0,
            2 => 100,
            3 => 250,
            4 => 500,
            5 => 1000,
            6 => 2000,
            7 => 3500,
            8 => 5500,
            9 => 8000,
            10 => 12000
        ];
        
        $nivel_actual = 1;
        foreach ($niveles as $nivel => $puntos_requeridos) {
            if ($puntos >= $puntos_requeridos) {
                $nivel_actual = $nivel;
            } else {
                break;
            }
        }
        
        return [
            'nivel' => $nivel_actual,
            'puntos_actuales' => $puntos,
            'puntos_siguiente_nivel' => $niveles[$nivel_actual + 1] ?? null
        ];
    }
    
    /**
     * Calcular logros desbloqueados
     */
    private function calcularLogros($user_id) {
        $logros = [];
        
        // Logro: Primera tarea entregada
        $primera_tarea = $this->db->select(
            "SELECT COUNT(*) as count FROM entregas_tareas WHERE estudiante_id = ?",
            [$user_id]
        );
        if ($primera_tarea[0]['count'] >= 1) {
            $logros[] = [
                'id' => 'primera_tarea',
                'nombre' => 'Primera Entrega',
                'descripcion' => 'Entregaste tu primera tarea',
                'icono' => '📝'
            ];
        }
        
        // Logro: Maestro Pomodoro
        $pomodoros = $this->db->select(
            "SELECT SUM(pomodoros_completados) as total FROM sesiones_pomodoro WHERE usuario_id = ?",
            [$user_id]
        );
        if (($pomodoros[0]['total'] ?? 0) >= 50) {
            $logros[] = [
                'id' => 'maestro_pomodoro',
                'nombre' => 'Maestro Pomodoro',
                'descripcion' => 'Completaste 50 sesiones Pomodoro',
                'icono' => '🍅'
            ];
        }
        
        return $logros;
    }
    
    /**
     * Calcular progreso hacia siguiente nivel
     */
    private function calcularProgresoNivel($puntos) {
        $nivel_info = $this->calcularNivel($puntos);
        
        if (!$nivel_info['puntos_siguiente_nivel']) {
            return 100; // Nivel máximo
        }
        
        $puntos_nivel_actual = $puntos;
        $puntos_necesarios = $nivel_info['puntos_siguiente_nivel'] - $puntos;
        $progreso = ($puntos_nivel_actual / $nivel_info['puntos_siguiente_nivel']) * 100;
        
        return min(100, max(0, $progreso));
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
    
    $config_api = new ConfiguracionAPI();
    $config_api->handleRequest($method, $endpoint, $id);
    
} catch (Exception $e) {
    error_log("❌ ConfiguracionAPI Fatal Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'error' => 'Error interno del servidor',
        'code' => 'INTERNAL_ERROR'
    ], JSON_UNESCAPED_UNICODE);
}
?>
