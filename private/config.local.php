<?php
declare(strict_types=1);

if (!defined('JUANTAP_APP_CONFIG_INCLUDE')) {
    http_response_code(404);
    exit;
}

/*
 * Copy this file to config.local.php on the hosting account.
 * Replace every placeholder before serving the application.
 * Never put real credentials or keys in this example file.
 */
return [
    'app' => [
        'environment' => 'development',
    ],
    'database' => [
        'host' => '127.0.0.1',
        'port' => 3306,
        'database' => 'terra_mango_fresh_local',
        'username' => 'root',
        'password' => '',
    ],
    'keys' => [
        'contact_lookup' => '0b2e464966bf19ccbe6e118ec5555473167eb92b536568a122f976e12ae12d66',
        'contact_encryption' => '0b2e464966bf19ccbe6e118ec5555473167eb92b536568a122f976e12ae12d66',
        'auth_rate_limit' => '0b2e464966bf19ccbe6e118ec5555473167eb92b536568a122f976e12ae12d66',
    ],
];
