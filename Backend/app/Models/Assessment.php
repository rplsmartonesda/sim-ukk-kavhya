<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Assessment extends Model
{
    protected $table = 'assessments';

    protected $guarded = [];

    public function items() {
        return $this->hasMany(AssessmentItem::class, 'assessment_id');
    }

    public function session() {
        return $this->belongsTo(ExamSession::class, 'session_id');
    }

    public function participant() {
        return $this->belongsTo(Participant::class);
    }

    public function assessor() {
        return $this->belongsTo(User::class, 'assessor_id');
    }
}
