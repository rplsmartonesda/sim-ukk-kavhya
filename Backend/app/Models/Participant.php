<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Participant extends Model
{
    protected $table = 'participants';

    protected $guarded = [];

    public function classroom() {
        return $this->belongsTo(Classroom::class);
    }

    public function package() {
        return $this->belongsTo(UkkPackage::class, 'package_id');
    }

    public function assessments() {
        return $this->hasMany(Assessment::class, 'participant_id');
    }

    public function sessions() {
        return $this->belongsToMany(ExamSession::class, 'exam_session_participants', 'participant_id', 'session_id')->withTimestamps();
    }
}
