<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Classroom extends Model
{
     protected $table = 'classrooms';

    protected $guarded = [];

    public function major() {
        return $this->belongsTo(Major::class);
    }

    public function participants() {
        return $this->hasMany(Participant::class, 'classroom_id');
    }

    public function examSessions() {
        return $this->hasMany(ExamSession::class, 'classroom_id');
    }
}
