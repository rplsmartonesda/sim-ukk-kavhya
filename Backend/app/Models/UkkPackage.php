<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UkkPackage extends Model
{
     protected $table = 'ukk_packages';

    protected $guarded = [];

    public function major() {
        return $this->belongsTo(Major::class);
    }

    public function examSessions() {
        return $this->hasMany(ExamSession::class, 'package_id');
    }

    public function elements() {
        return $this->hasMany(CompetencyElement::class, 'package_id')->orderBy('type')->orderBy('sort_order');
    }
}
