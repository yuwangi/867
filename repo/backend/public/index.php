<?php
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Factory\AppFactory;
use Illuminate\Database\Capsule\Manager as Capsule;
use App\Controllers\InviteController;

require __DIR__ . '/../vendor/autoload.php';

// Load Env
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__ . '/..');
$dotenv->safeLoad();

// Setup Eloquent
$capsule = new Capsule;
$capsule->addConnection([
    'driver'    => 'mysql',
    'host'      => getenv('DB_HOST') ?: 'db',
    'database'  => getenv('DB_DATABASE') ?: 'invite_app',
    'username'  => getenv('DB_USERNAME') ?: 'app_user',
    'password'  => getenv('DB_PASSWORD') ?: 'app_password',
    'charset'   => 'utf8',
    'collation' => 'utf8_unicode_ci',
    'prefix'    => '',
]);
$capsule->setAsGlobal();
$capsule->bootEloquent();

// Create App
$app = AppFactory::create();

// Add CORS Middleware
$app->add(function ($request, $handler) {
    $response = $handler->handle($request);
    return $response
            ->withHeader('Access-Control-Allow-Origin', '*')
            ->withHeader('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type, Accept, Origin, Authorization')
            ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
});

// Add Body Parsing Middleware
$app->addBodyParsingMiddleware();

// Routes
$app->options('/{routes:.+}', function ($request, $response, $args) {
    return $response;
});

// API Routes
$app->group('/api', function ($group) {
    $group->post('/invites', [InviteController::class, 'create']);
    $group->get('/invites/{id}', [InviteController::class, 'get']);
    // Init DB Route for convenience (normally done via migration)
    $group->get('/init-db', [InviteController::class, 'initDb']);
});

$app->run();
