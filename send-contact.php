<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, string $message): void
{
    http_response_code($status);
    echo json_encode(
        ['success' => $status >= 200 && $status < 300, 'message' => $message],
        JSON_UNESCAPED_UNICODE
    );
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, 'Metodo non consentito.');
}

$configPath = __DIR__ . DIRECTORY_SEPARATOR . 'resend-config.php';
if (!is_file($configPath)) {
    error_log('send-contact.php: resend-config.php non trovato.');
    respond(500, 'Servizio temporaneamente non disponibile.');
}

// Supporta sia un file di configurazione che restituisce un array,
// sia un file che definisce $apiKey o $config.
$configResult = require $configPath;
$configValues = is_array($configResult) ? $configResult : (isset($config) && is_array($config) ? $config : []);
$apiKey = $apiKey ?? ($configValues['api_key'] ?? '');
if (!is_string($apiKey) || trim($apiKey) === '') {
    error_log('send-contact.php: API key Resend non configurata.');
    respond(500, 'Servizio temporaneamente non disponibile.');
}

$rawInput = file_get_contents('php://input') ?: '';
$contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
if (str_contains($contentType, 'application/json')) {
    $input = json_decode($rawInput, true);
    if (!is_array($input)) {
        respond(400, 'Richiesta non valida.');
    }
} else {
    $input = $_POST;
}

$honeypot = trim((string)($input['website'] ?? $input['_honey'] ?? ''));
if ($honeypot !== '') {
    // Risposta neutra per i bot: non inviare la richiesta.
    respond(200, 'Richiesta inviata correttamente.');
}

$name = trim((string)($input['name'] ?? ''));
$email = trim((string)($input['email'] ?? ''));
$phone = trim((string)($input['phone'] ?? ''));
if ($phone === '') {
    $phone = trim((string)($input['phone_prefix'] ?? '') . ' ' . (string)($input['phone_number'] ?? ''));
}
$company = trim((string)($input['company'] ?? ''));
$type = trim((string)($input['type'] ?? ''));
$budget = trim((string)($input['budget'] ?? ''));
$timing = trim((string)($input['timing'] ?? ''));
$message = trim((string)($input['message'] ?? ''));
$privacy = trim((string)($input['privacy_read'] ?? ''));

if ($name === '' || mb_strlen($name) > 100) {
    respond(422, 'Inserisci un nome valido.');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 150) {
    respond(422, 'Inserisci un indirizzo email valido.');
}
if ($type === '' || mb_strlen($type) > 150) {
    respond(422, 'Seleziona la tipologia del progetto.');
}
if ($message === '' || mb_strlen($message) > 3000) {
    respond(422, 'Inserisci una descrizione valida del progetto.');
}
if ($privacy !== 'yes') {
    respond(422, 'È necessario prendere visione dell’informativa privacy.');
}

$allowedTypes = ['Siti web professionali', 'E-commerce', 'Applicazioni gestionali', 'Restyling e miglioramenti', 'Collaborazione', 'Altro progetto', 'web', 'commerce', 'application', 'restyling', 'collaboration', 'other'];
if (!in_array($type, $allowedTypes, true)) {
    respond(422, 'La tipologia del progetto non è valida.');
}

$lines = [
    'Nuova richiesta dal portfolio alessiocogoni.com',
    '',
    'Nome: ' . $name,
    'Email: ' . $email,
    'Telefono: ' . ($phone !== '' ? $phone : 'Non indicato'),
    'Azienda: ' . ($company !== '' ? $company : 'Non indicata'),
    'Servizio: ' . $type,
    'Budget: ' . ($budget !== '' ? $budget : 'Non indicato'),
    'Tempistiche: ' . ($timing !== '' ? $timing : 'Non indicate'),
    '',
    'Descrizione del progetto:',
    $message,
];
$textBody = implode("\n", $lines);
$htmlBody = '<h2>Nuova richiesta dal portfolio</h2>'
    . '<p><strong>Nome:</strong> ' . htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>'
    . '<p><strong>Email:</strong> ' . htmlspecialchars($email, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>'
    . '<p><strong>Telefono:</strong> ' . htmlspecialchars($phone !== '' ? $phone : 'Non indicato', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>'
    . '<p><strong>Azienda:</strong> ' . htmlspecialchars($company !== '' ? $company : 'Non indicata', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>'
    . '<p><strong>Servizio:</strong> ' . htmlspecialchars($type, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>'
    . '<p><strong>Budget:</strong> ' . htmlspecialchars($budget !== '' ? $budget : 'Non indicato', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>'
    . '<p><strong>Tempistiche:</strong> ' . htmlspecialchars($timing !== '' ? $timing : 'Non indicate', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>'
    . '<h3>Descrizione del progetto</h3><p>' . nl2br(htmlspecialchars($message, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')) . '</p>';

$payload = [
    'from' => 'Alessio Cogoni <contatti@alessiocogoni.com>',
    'to' => ['acogoni06@gmail.com'],
    'reply_to' => $email,
    'subject' => 'Nuova richiesta cliente - Alessio Cogoni',
    'text' => $textBody,
    'html' => $htmlBody,
];

if (!function_exists('curl_init')) {
    error_log('send-contact.php: estensione cURL non disponibile.');
    respond(500, 'Servizio temporaneamente non disponibile.');
}

$curl = curl_init('https://api.resend.com/emails');
curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . trim($apiKey),
        'Content-Type: application/json',
        'Accept: application/json',
    ],
    CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 30,
]);

$responseBody = curl_exec($curl);
$curlError = curl_error($curl);
$statusCode = (int)curl_getinfo($curl, CURLINFO_HTTP_CODE);
curl_close($curl);

if ($responseBody === false || $curlError !== '') {
    error_log('send-contact.php: errore di connessione Resend: ' . $curlError);
    respond(502, 'Invio non riuscito. Riprova tra qualche minuto.');
}

$responseData = json_decode((string)$responseBody, true);
if ($statusCode < 200 || $statusCode >= 300 || !is_array($responseData) || empty($responseData['id'])) {
    error_log('send-contact.php: Resend ha restituito HTTP ' . $statusCode . '.');
    respond(502, 'Il servizio email non ha accettato la richiesta. Riprova tra qualche minuto.');
}

respond(200, 'Richiesta inviata correttamente.');
