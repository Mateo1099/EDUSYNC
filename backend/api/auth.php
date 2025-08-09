<?php
/**
 * API DE AUTENTICACIÓN - EduSync Backend
 * 
 * Este archivo maneja todas las operaciones de autenticación:
 * - Login de usuarios
 * - Registro de nuevos usuarios
 * - Verificación de sesiones
 * - Logout
 * - Recuperación de contraseñas
 * 
 * Utiliza JWT (JSON Web Tokens) para autenticación sin estado
 * y bcrypt para hash seguro de contraseñas.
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
 * Clase AuthAPI - Manejo de autenticación
 * 
 * Esta clase contiene todos los métodos necesarios para
 * la autenticación y autorización de usuarios en EduSync.
 */
class AuthAPI {
    private $db;
    private $secret_key = 'EduSync_Secret_Key_2024!@#$%'; // En producción usar variable de entorno
    
    /**
     * Constructor - Inicializa la conexión a base de datos
     */
    public function __construct() {
        $this->db = getDatabase();
    }
    
    /**
     * Procesar solicitudes de la API
     * 
     * @param string $method Método HTTP (GET, POST, PUT, DELETE)
     * @param string $endpoint Endpoint solicitado
     */
    public function handleRequest($method, $endpoint) {
        try {
            switch ($method) {
                case 'POST':
                    $this->handlePost($endpoint);
                    break;
                case 'GET':
                    $this->handleGet($endpoint);
                    break;
                case 'PUT':
                    $this->handlePut($endpoint);
                    break;
                case 'DELETE':
                    $this->handleDelete($endpoint);
                    break;
                default:
                    $this->sendResponse(405, ['error' => 'Método no permitido']);
            }
        } catch (Exception $e) {
            error_log("❌ AuthAPI Error: " . $e->getMessage());
            $this->sendResponse(500, ['error' => 'Error interno del servidor']);
        }
    }
    
    /**
     * Manejar solicitudes POST
     * 
     * @param string $endpoint Endpoint solicitado
     */
    private function handlePost($endpoint) {
        $input = json_decode(file_get_contents('php://input'), true);
        
        switch ($endpoint) {
            case 'login':
                $this->login($input);
                break;
            case 'register':
                $this->register($input);
                break;
            case 'forgot-password':
                $this->forgotPassword($input);
                break;
            case 'reset-password':
                $this->resetPassword($input);
                break;
            case 'logout':
                $this->logout($input);
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Manejar solicitudes GET
     * 
     * @param string $endpoint Endpoint solicitado
     */
    private function handleGet($endpoint) {
        switch ($endpoint) {
            case 'verify-token':
                $this->verifyToken();
                break;
            case 'user-info':
                $this->getUserInfo();
                break;
            default:
                $this->sendResponse(404, ['error' => 'Endpoint no encontrado']);
        }
    }
    
    /**
     * Iniciar sesión de usuario
     * 
     * @param array $data Datos de login (email, password)
     */
    private function login($data) {
        // Validar datos de entrada
        if (!isset($data['email']) || !isset($data['password'])) {
            $this->sendResponse(400, [
                'error' => 'Email y contraseña son requeridos',
                'code' => 'MISSING_CREDENTIALS'
            ]);
            return;
        }
        
        $email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
        $password = $data['password'];
        
        // Validar formato de email
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->sendResponse(400, [
                'error' => 'Formato de email inválido',
                'code' => 'INVALID_EMAIL'
            ]);
            return;
        }
        
        // Buscar usuario en la base de datos
        $query = "SELECT id, nombre, email, password, rol, estado, avatar, ultima_conexion 
                  FROM usuarios WHERE email = ? AND estado = 'activo'";
        $users = $this->db->select($query, [$email]);
        
        if (empty($users)) {
            $this->sendResponse(401, [
                'error' => 'Credenciales inválidas',
                'code' => 'INVALID_CREDENTIALS'
            ]);
            return;
        }
        
        $user = $users[0];
        
        // Verificar contraseña
        if (!password_verify($password, $user['password'])) {
            $this->sendResponse(401, [
                'error' => 'Credenciales inválidas',
                'code' => 'INVALID_CREDENTIALS'
            ]);
            return;
        }
        
        // Actualizar última conexión
        $this->db->update(
            "UPDATE usuarios SET ultima_conexion = NOW() WHERE id = ?",
            [$user['id']]
        );
        
        // Generar token JWT
        $token = $this->generateJWT([
            'user_id' => $user['id'],
            'email' => $user['email'],
            'rol' => $user['rol'],
            'exp' => time() + (24 * 60 * 60) // Expira en 24 horas
        ]);
        
        // Respuesta exitosa
        $this->sendResponse(200, [
            'success' => true,
            'message' => 'Login exitoso',
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'nombre' => $user['nombre'],
                'email' => $user['email'],
                'rol' => $user['rol'],
                'avatar' => $user['avatar'],
                'ultima_conexion' => $user['ultima_conexion']
            ]
        ]);
    }
    
    /**
     * Registrar nuevo usuario
     * 
     * @param array $data Datos de registro
     */
    private function register($data) {
        // Validar datos requeridos
        $required_fields = ['nombre', 'email', 'password', 'rol'];
        foreach ($required_fields as $field) {
            if (!isset($data[$field]) || empty($data[$field])) {
                $this->sendResponse(400, [
                    'error' => "El campo {$field} es requerido",
                    'code' => 'MISSING_FIELD'
                ]);
                return;
            }
        }
        
        $nombre = trim($data['nombre']);
        $email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
        $password = $data['password'];
        $rol = $data['rol'];
        
        // Validaciones
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->sendResponse(400, [
                'error' => 'Formato de email inválido',
                'code' => 'INVALID_EMAIL'
            ]);
            return;
        }
        
        if (strlen($password) < 6) {
            $this->sendResponse(400, [
                'error' => 'La contraseña debe tener al menos 6 caracteres',
                'code' => 'WEAK_PASSWORD'
            ]);
            return;
        }
        
        if (!in_array($rol, ['admin', 'estudiante', 'padre', 'profesor'])) {
            $this->sendResponse(400, [
                'error' => 'Rol inválido',
                'code' => 'INVALID_ROLE'
            ]);
            return;
        }
        
        // Verificar si el email ya existe
        $existing_users = $this->db->select(
            "SELECT id FROM usuarios WHERE email = ?",
            [$email]
        );
        
        if (!empty($existing_users)) {
            $this->sendResponse(409, [
                'error' => 'El email ya está registrado',
                'code' => 'EMAIL_EXISTS'
            ]);
            return;
        }
        
        // Hash de la contraseña
        $hashed_password = password_hash($password, PASSWORD_DEFAULT);
        
        // Insertar nuevo usuario
        $user_id = $this->db->insert(
            "INSERT INTO usuarios (nombre, email, password, rol, estado, fecha_registro) 
             VALUES (?, ?, ?, ?, 'activo', NOW())",
            [$nombre, $email, $hashed_password, $rol]
        );
        
        if ($user_id) {
            // Crear configuraciones por defecto para el usuario
            $default_config = [
                'tema' => 'claro',
                'idioma' => 'es',
                'notificaciones' => true,
                'pomodoro' => [
                    'tiempo_trabajo' => 25,
                    'tiempo_descanso_corto' => 5,
                    'tiempo_descanso_largo' => 15
                ]
            ];
            
            $this->db->insert(
                "INSERT INTO configuraciones_usuario (usuario_id, configuraciones) VALUES (?, ?)",
                [$user_id, json_encode($default_config)]
            );
            
            $this->sendResponse(201, [
                'success' => true,
                'message' => 'Usuario registrado exitosamente',
                'user_id' => $user_id
            ]);
        } else {
            $this->sendResponse(500, [
                'error' => 'Error al crear el usuario',
                'code' => 'CREATION_FAILED'
            ]);
        }
    }
    
    /**
     * Verificar token JWT
     */
    private function verifyToken() {
        $headers = getallheaders();
        $token = null;
        
        // Obtener token del header Authorization
        if (isset($headers['Authorization'])) {
            $auth_header = $headers['Authorization'];
            if (preg_match('/Bearer\s+(.*)$/i', $auth_header, $matches)) {
                $token = $matches[1];
            }
        }
        
        if (!$token) {
            $this->sendResponse(401, [
                'error' => 'Token no proporcionado',
                'code' => 'NO_TOKEN'
            ]);
            return;
        }
        
        $decoded = $this->verifyJWT($token);
        
        if ($decoded) {
            $this->sendResponse(200, [
                'valid' => true,
                'user' => $decoded
            ]);
        } else {
            $this->sendResponse(401, [
                'error' => 'Token inválido o expirado',
                'code' => 'INVALID_TOKEN'
            ]);
        }
    }
    
    /**
     * Obtener información del usuario autenticado
     */
    private function getUserInfo() {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(401, [
                'error' => 'No autorizado',
                'code' => 'UNAUTHORIZED'
            ]);
            return;
        }
        
        // Obtener información completa del usuario
        $query = "SELECT id, nombre, email, rol, estado, avatar, telefono, 
                         fecha_nacimiento, direccion, fecha_registro, ultima_conexion
                  FROM usuarios WHERE id = ?";
        $users = $this->db->select($query, [$user['user_id']]);
        
        if (empty($users)) {
            $this->sendResponse(404, [
                'error' => 'Usuario no encontrado',
                'code' => 'USER_NOT_FOUND'
            ]);
            return;
        }
        
        $user_info = $users[0];
        unset($user_info['password']); // Nunca enviar la contraseña
        
        $this->sendResponse(200, [
            'success' => true,
            'user' => $user_info
        ]);
    }
    
    /**
     * Cerrar sesión (logout)
     * 
     * @param array $data Datos del logout
     */
    private function logout($data) {
        // En un sistema JWT sin estado, el logout se maneja en el frontend
        // eliminando el token. Aquí podríamos implementar una blacklist de tokens
        
        $this->sendResponse(200, [
            'success' => true,
            'message' => 'Sesión cerrada exitosamente'
        ]);
    }
    
    /**
     * Generar token JWT
     * 
     * @param array $payload Datos a incluir en el token
     * @return string Token JWT generado
     */
    private function generateJWT($payload) {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $payload = json_encode($payload);
        
        $base64Header = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
        $base64Payload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
        
        $signature = hash_hmac('sha256', $base64Header . "." . $base64Payload, $this->secret_key, true);
        $base64Signature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
        
        return $base64Header . "." . $base64Payload . "." . $base64Signature;
    }
    
    /**
     * Verificar token JWT
     * 
     * @param string $token Token a verificar
     * @return array|false Datos del token o false si es inválido
     */
    private function verifyJWT($token) {
        $parts = explode('.', $token);
        
        if (count($parts) !== 3) {
            return false;
        }
        
        [$header, $payload, $signature] = $parts;
        
        // Verificar firma
        $valid_signature = str_replace(['+', '/', '='], ['-', '_', ''], 
            base64_encode(hash_hmac('sha256', $header . "." . $payload, $this->secret_key, true)));
        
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
     * Obtener usuario actual desde el token
     * 
     * @return array|false Datos del usuario o false si no está autenticado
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
     * Enviar respuesta JSON
     * 
     * @param int $status_code Código de estado HTTP
     * @param array $data Datos a enviar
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
    // Obtener método HTTP y endpoint
    $method = $_SERVER['REQUEST_METHOD'];
    $request_uri = $_SERVER['REQUEST_URI'];
    
    // Extraer endpoint de la URI
    $path_parts = explode('/', trim($request_uri, '/'));
    $endpoint = end($path_parts);
    
    // Crear instancia de la API y procesar solicitud
    $auth_api = new AuthAPI();
    $auth_api->handleRequest($method, $endpoint);
    
} catch (Exception $e) {
    error_log("❌ AuthAPI Fatal Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'error' => 'Error interno del servidor',
        'code' => 'INTERNAL_ERROR'
    ], JSON_UNESCAPED_UNICODE);
}
?>
