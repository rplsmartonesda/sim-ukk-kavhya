<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Major extends Model
{
    protected $table = 'majors';

    protected $guarded = [];

    public function classrooms() {
        return $this->hasMany(Classroom::class, 'major_id');
    }

    public function users() {
        return $this->hasMany(User::class, 'major_id');
    }

    public function packages() {
        return $this->hasMany(UkkPackage::class, 'major_id');
    }
}
