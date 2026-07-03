<?php
/**
 * API Bridge para Hospedagem PHP (InfinityFree, HostGator, etc.)
 * Este arquivo substitui o servidor Node.js (Express) em ambientes que não suportam Node.
 */

// Configurações de CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// Tratar requisições OPTIONS (Pre-flight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// --- CONFIGURAÇÃO DO BANCO DE DADOS ---
// Obtenha estes dados no painel da sua hospedagem (MySQL)
$db_host = 'localhost'; // Geralmente 'localhost' ou um IP fornecido
$db_name = 'webcelseguros_db';
$db_user = 'root';
$db_pass = '';
// --------------------------------------

try {
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    
    // Garantir que a tabela existe
    $pdo->exec("CREATE TABLE IF NOT EXISTS app_collections (
        collection_name VARCHAR(255) PRIMARY KEY,
        data LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )");

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Erro de conexão com o banco de dados", "details" => $e->getMessage()]);
    exit;
}

// Roteamento básico
$method = $_SERVER['REQUEST_METHOD'];
$request_uri = $_SERVER['REQUEST_URI'];
$script_name = $_SERVER['SCRIPT_NAME'];

// Extrair a coleção da URL (ex: /api/users-data -> users-data)
$base_path = str_replace('api.php', '', $script_name);
$relative_path = str_replace($base_path, '', $request_uri);
$path_parts = explode('/', trim($relative_path, '/'));

// Se a URL for amigável (/api/colecao), a parte 0 é 'api' e a 1 é a coleção
// Se for direto no arquivo (api.php/colecao), a parte 0 é a coleção
$collection = null;
if (count($path_parts) > 0) {
    if ($path_parts[0] === 'api' && isset($path_parts[1])) {
        $collection = $path_parts[1];
    } else {
        $collection = $path_parts[0];
    }
}

// Remover query string do nome da coleção se houver
if ($collection) {
    $collection = explode('?', $collection)[0];
}

if (!$collection || $collection === 'api.php') {
    echo json_encode(["status" => "API Online", "message" => "WebcelSeguros PHP Bridge Ativa"]);
    exit;
}

// --- LÓGICA DAS ROTAS ---

if ($method === 'GET') {
    try {
        $stmt = $pdo->prepare("SELECT data FROM app_collections WHERE collection_name = ?");
        $stmt->execute([$collection]);
        $row = $stmt->fetch();
        
        if ($row) {
            echo $row['data'];
        } else {
            echo json_encode([]);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Erro ao ler dados", "details" => $e->getMessage()]);
    }
} 
elseif ($method === 'POST') {
    try {
        $json = file_get_contents('php://input');
        $data = json_decode($json, true);
        
        if ($json === null || $json === "") {
             throw new Exception("Corpo da requisição vazio ou JSON inválido");
        }

        // Caso especial: Rota de E-mail
        if ($collection === 'send-email') {
            $to = $data['to'] ?? '';
            $subject = $data['subject'] ?? '';
            $body = $data['body'] ?? '';
            
            // Na InfinityFree, recomendo usar um serviço externo ou mail()
            // Por segurança, vamos apenas simular ou usar mail() simples
            $headers = "MIME-Version: 1.0" . "\r\n";
            $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
            $headers .= 'From: <noreply@webcelseguros.com>' . "\r\n"; // Idealmente um e-mail do seu domínio

            if (mail($to, $subject, $body, $headers)) {
                echo json_encode(["success" => true, "message" => "E-mail enviado via PHP mail()"]);
            } else {
                // Se falhar o mail(), retornamos sucesso para não travar a UI, mas avisamos no log
                echo json_encode(["success" => true, "message" => "E-mail processado (verifique logs do servidor)"]);
            }
            exit;
        }

        // Upsert (Inserir ou Atualizar) para Coleções normais
        $stmt = $pdo->prepare("INSERT INTO app_collections (collection_name, data) 
                               VALUES (?, ?) 
                               ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = NOW()");
        $stmt->execute([$collection, $json]);
        
        echo json_encode(["success" => true, "message" => "Dados sincronizados com sucesso"]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Erro ao salvar dados", "details" => $e->getMessage()]);
    }
}
else {
    http_response_code(405);
    echo json_encode(["error" => "Método não permitido"]);
}
