<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamSession extends Model
{
    protected $table = 'exam_sessions';

    protected $guarded = [];

    public function package() {
        return $this->belongsTo(UkkPackage::class);
    }

    public function classroom() {
        return $this->belongsTo(Classroom::class);
    }

    public function assessments() {
        return $this->hasMany(Assessment::class, 'session_id');
    }

    public function participants() {
        return $this->belongsToMany(Participant::class, 'exam_session_participants', 'session_id', 'participant_id')->withTimestamps();
    }

    public function internalAssessor() {
        return $this->belongsTo(User::class, 'internal_assessor_id');
    }

    public function externalAssessor() {
        return $this->belongsTo(User::class, 'external_assessor_id');
    }
}
