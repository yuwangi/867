<?php
namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Models\Invitation;
use Illuminate\Database\Capsule\Manager as Capsule;

class InviteController {

    private function ensureTableExists() {
        if (!Capsule::schema()->hasTable('invitations')) {
            Capsule::schema()->create('invitations', function ($table) {
                $table->increments('id');
                $table->string('name');
                $table->string('email')->nullable();
                $table->text('message');
                $table->string('theme_color')->default('blue');
                $table->timestamps();
            });
        }
    }

    public function create(Request $request, Response $response, $args) {
        $this->ensureTableExists();
        $data = $request->getParsedBody();

        // Basic Validation
        if (empty($data['name']) || empty($data['message'])) {
            $payload = json_encode(['error' => 'Name and Message are required']);
            $response->getBody()->write($payload);
            return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
        }

        if (strlen($data['name']) > 50) {
            $payload = json_encode(['error' => 'Name too long (max 50)']);
            $response->getBody()->write($payload);
            return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
        }
        
        if (strlen($data['message']) > 500) {
            $payload = json_encode(['error' => 'Message too long (max 500)']);
            $response->getBody()->write($payload);
            return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
        }

        try {
            $invite = Invitation::create([
                'name' => $data['name'],
                'email' => $data['email'] ?? '',
                'message' => $data['message'],
                'theme_color' => $data['theme_color'] ?? 'blue'
            ]);

            $payload = json_encode(['success' => true, 'id' => $invite->id]);
            $response->getBody()->write($payload);
            return $response->withHeader('Content-Type', 'application/json')->withStatus(201);

        } catch (\Exception $e) {
            $payload = json_encode(['error' => $e->getMessage()]);
            $response->getBody()->write($payload);
            return $response->withHeader('Content-Type', 'application/json')->withStatus(500);
        }
    }

    public function get(Request $request, Response $response, $args) {
        $this->ensureTableExists(); // Ensure table exists for read too
        $id = $args['id'];
        $invite = Invitation::find($id);

        if (!$invite) {
            $payload = json_encode(['error' => 'Invitation not found']);
            $response->getBody()->write($payload);
            return $response->withHeader('Content-Type', 'application/json')->withStatus(404);
        }

        $response->getBody()->write($invite->toJson());
        return $response->withHeader('Content-Type', 'application/json');
    }

    // Checking/Creating Table Schema (Explicit endpoint if needed)
    public function initDb(Request $request, Response $response) {
        try {
            $this->ensureTableExists();
            $msg = "Table 'invitations' check/create loop completed.";
            $response->getBody()->write(json_encode(['status' => $msg]));
            return $response->withHeader('Content-Type', 'application/json');
        } catch (\Exception $e) {
            $response->getBody()->write(json_encode(['error' => $e->getMessage()]));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(500);
        }
    }
}
