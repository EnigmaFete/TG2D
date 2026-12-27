<?php
if (!function_exists("tg2d_val")) {
    function tg2d_val($val, $default = "") {
        return isset($val) && $val !== null ? $val : $default;
    }
}
/**
 * TG2D MAROC — CONFIGURATION SYSTÈME & BASE DE DONNÉES
 * Configuration de l'environnement, de la base de données et du service de notifications email.
 */

// Fuseau horaire du Maroc
date_default_timezone_set('Africa/Casablanca');

return [
    // -------------------------------------------------------------
    // 1. CONFIGURATION DE LA BASE DE DONNÉES
    // -------------------------------------------------------------
    // Types supportés : 'sqlite' (zéro configuration, recommandé pour cPanel/local) ou 'mysql'
    'db' => [
        'driver' => 'sqlite', // 'sqlite' ou 'mysql'
        
        // Configuration SQLite
        'sqlite_path' => __DIR__ . '/../data/inquiries.sqlite',
        
        // Configuration MySQL (optionnel, pour basculer sur une base MySQL cPanel)
        'mysql' => [
            'host'     => '127.0.0.1',
            'port'     => 3306,
            'database' => 'tg2d_inquiries',
            'username' => 'root',
            'password' => '',
            'charset'  => 'utf8mb4'
        ]
    ],

    // -------------------------------------------------------------
    // 2. NOTIFICATIONS EMAIL AUTOMATIQUES
    // -------------------------------------------------------------
    'mail' => [
        // Destinataire principal recevant chaque notification de projet
        'notify_emails' => [
            'contact@tg2d.ma'
        ],
        
        // Nom de l'expéditeur et adresse d'envoi
        'from_name'  => 'TG2D Maroc — Chantiers & Études',
        'from_email' => 'noreply@tg2d.ma', // ou contact@tg2d.ma sur serveurs restreints

        // Confirmation automatique envoyée au client qui a fait la demande
        'send_client_confirmation' => true,

        // Mode d'envoi : 'mail' (fonction native PHP mail(), standard cPanel) ou 'smtp'
        'transport' => 'mail',

        // Configuration SMTP optionnelle (si transport = 'smtp')
        'smtp' => [
            'host'       => 'smtp.gmail.com', // ou mail.tg2d.ma
            'port'       => 587,
            'encryption' => 'tls', // 'tls' ou 'ssl'
            'username'   => 'contact@tg2d.ma',
            'password'   => '' // Mot de passe d'application si SMTP Gmail
        ]
    ],

    // -------------------------------------------------------------
    // 3. SÉCURITÉ & TABLEAU DE BORD ADMIN
    // -------------------------------------------------------------
    'admin' => [
        'username' => 'admin',
        // Le mot de passe n'est JAMAIS écrit ici : ce fichier fait partie du code du projet.
        // Il est lu dans un fichier texte hors du dossier public, à côté de public_html.
        'password_file' => (strpos(__DIR__, '/public_html/') !== false
            ? strstr(__DIR__, '/public_html/', true)
            : dirname(dirname(__DIR__))) . '/tg2d-admin-password.txt',
        'session_lifetime' => 86400 * 7 // 7 jours
    ],

    // -------------------------------------------------------------
    // 4. MÉTADONNÉES DE L'ENTREPRISE
    // -------------------------------------------------------------
    'company' => [
        'name'    => 'TG2D MAROC',
        'tagline' => 'Entreprise Générale de Bâtiment, Génie Civil & Travaux Publics',
        'phone'   => '+212 6 18 39 23 28',
        'whatsapp'=> '212618392328',
        'email'   => 'contact@tg2d.ma',
        'website' => 'https://tg2d.ma'
    ]
];
