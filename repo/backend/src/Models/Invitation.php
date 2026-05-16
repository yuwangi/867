<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Invitation extends Model {
    protected $table = 'invitations';
    protected $fillable = ['name', 'email', 'message', 'theme_color'];
    public $timestamps = true;
}
