<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['message' => 'Method not allowed']);
    exit;
}

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$message = trim($_POST['message'] ?? '');

if ($name === '' || $email === '' || $message === '') {
    http_response_code(422);
    echo json_encode(['message' => 'All fields are required']);
    exit;
}

$name = str_replace(["\r", "\n"], ' ', $name);
$email = filter_var($email, FILTER_VALIDATE_EMAIL);

if (!$email) {
    http_response_code(422);
    echo json_encode(['message' => 'Invalid email address']);
    exit;
}

$to = 'dilkumarthing19@gmail.com';
$subject = 'Portfolio Contact from ' . $name;
$body = "Name: {$name}\n"
    . "Email: {$email}\n\n"
    . "Message:\n{$message}\n";

$fromDomain = $_SERVER['SERVER_NAME'] ?? 'localhost';
$headers = [
    'From: Portfolio Contact <noreply@' . $fromDomain . '>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: PHP/' . phpversion(),
];

if (!mail($to, $subject, $body, implode("\r\n", $headers))) {
    http_response_code(500);
    echo json_encode(['message' => 'Mail could not be sent']);
    exit;
}

echo json_encode(['message' => 'Mail sent']);
