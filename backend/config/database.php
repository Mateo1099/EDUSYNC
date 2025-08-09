<?php
/**
 * CONFIGURACIÓN DE BASE DE DATOS - EduSync Backend
 * 
 * Este archivo contiene la configuración para conectar con MySQL
 * usando XAMPP y phpMyAdmin. Todas las credenciales son para
 * desarrollo local y son completamente gratuitas.
 * 
 * @author EduSync Development Team
 * @version 1.0
 * @since 2025-01-19
 */

// Configuración de la base de datos (XAMPP por defecto)
define('DB_HOST', 'localhost');           // Servidor MySQL (XAMPP default)
define('DB_PORT', '3306');                // Puerto MySQL (XAMPP default)
define('DB_NAME', 'edusync'); // Tu base de datos existente
define('DB_USER', 'root');                // Usuario por defecto de XAMPP
define('DB_PASS', '');                    // Contraseña vacía por defecto en XAMPP
define('DB_CHARSET', 'utf8mb4');          // Codificación para emojis y caracteres especiales

/**
 * Clase Database - Manejo de conexión MySQL
 * 
 * Esta clase implementa el patrón Singleton para asegurar
 * una sola conexión a la base de datos durante toda la ejecución.
 * Utiliza PDO para mayor seguridad y compatibilidad.
 */
class Database {
    private static $instance = null;
    private $connection;
    
    /**
     * Constructor privado para implementar Singleton
     * Establece la conexión PDO con manejo de errores
     */
    private function __construct() {
        try {
            // DSN (Data Source Name) para MySQL
            $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            
            // Opciones de PDO para mayor seguridad y rendimiento
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,    // Lanzar excepciones en errores
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,          // Fetch asociativo por defecto
                PDO::ATTR_EMULATE_PREPARES   => false,                     // Usar prepared statements reales
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES " . DB_CHARSET  // Establecer charset
            ];
            
            // Crear conexión PDO
            $this->connection = new PDO($dsn, DB_USER, DB_PASS, $options);
            
            // Log de conexión exitosa (solo en desarrollo)
            error_log("✅ EduSync: Conexión a base de datos establecida correctamente");
            
        } catch (PDOException $e) {
            // Log del error y mensaje amigable
            error_log("❌ EduSync Database Error: " . $e->getMessage());
            die("Error de conexión a la base de datos. Verifica que XAMPP esté ejecutándose.");
        }
    }
    
    /**
     * Obtener instancia única de la base de datos (Singleton)
     * 
     * @return Database Instancia única de la clase Database
     */
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    /**
     * Obtener la conexión PDO
     * 
     * @return PDO Objeto de conexión PDO
     */
    public function getConnection() {
        return $this->connection;
    }
    
    /**
     * Ejecutar consulta SELECT con parámetros seguros
     * 
     * @param string $query Consulta SQL con placeholders
     * @param array $params Parámetros para la consulta
     * @return array Resultados de la consulta
     */
    public function select($query, $params = []) {
        try {
            $stmt = $this->connection->prepare($query);
            $stmt->execute($params);
            return $stmt->fetchAll();
        } catch (PDOException $e) {
            error_log("❌ EduSync SELECT Error: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Ejecutar consulta INSERT con parámetros seguros
     * 
     * @param string $query Consulta SQL INSERT
     * @param array $params Parámetros para la consulta
     * @return int|false ID del registro insertado o false en error
     */
    public function insert($query, $params = []) {
        try {
            $stmt = $this->connection->prepare($query);
            $stmt->execute($params);
            return $this->connection->lastInsertId();
        } catch (PDOException $e) {
            error_log("❌ EduSync INSERT Error: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Ejecutar consulta UPDATE con parámetros seguros
     * 
     * @param string $query Consulta SQL UPDATE
     * @param array $params Parámetros para la consulta
     * @return int|false Número de filas afectadas o false en error
     */
    public function update($query, $params = []) {
        try {
            $stmt = $this->connection->prepare($query);
            $stmt->execute($params);
            return $stmt->rowCount();
        } catch (PDOException $e) {
            error_log("❌ EduSync UPDATE Error: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Ejecutar consulta DELETE con parámetros seguros
     * 
     * @param string $query Consulta SQL DELETE
     * @param array $params Parámetros para la consulta
     * @return int|false Número de filas eliminadas o false en error
     */
    public function delete($query, $params = []) {
        try {
            $stmt = $this->connection->prepare($query);
            $stmt->execute($params);
            return $stmt->rowCount();
        } catch (PDOException $e) {
            error_log("❌ EduSync DELETE Error: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Iniciar transacción
     */
    public function beginTransaction() {
        return $this->connection->beginTransaction();
    }
    
    /**
     * Confirmar transacción
     */
    public function commit() {
        return $this->connection->commit();
    }
    
    /**
     * Revertir transacción
     */
    public function rollback() {
        return $this->connection->rollback();
    }
    
    /**
     * Prevenir clonación del objeto (Singleton)
     */
    private function __clone() {}
    
    /**
     * Prevenir deserialización del objeto (Singleton)
     */
    public function __wakeup() {}
}

/**
 * Función helper para obtener la conexión de base de datos
 * 
 * @return PDO Conexión a la base de datos
 */
function getDB() {
    return Database::getInstance()->getConnection();
}

/**
 * Función helper para obtener la instancia de Database
 * 
 * @return Database Instancia de la clase Database
 */
function getDatabase() {
    return Database::getInstance();
}

// Verificar conexión al cargar el archivo
try {
    $testConnection = Database::getInstance();
    // echo "✅ Configuración de base de datos cargada correctamente\n";
} catch (Exception $e) {
    error_log("❌ Error al cargar configuración de base de datos: " . $e->getMessage());
}
?>
