<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AssessmentItem extends Model
{
    protected $table = 'assessment_items';

    protected $guarded = [];

    public function assessment() {
        return $this->belongsTo(Assessment::class);
    }

    public function element() {
        return $this->belongsTo(CompetencyElement::class, 'element_id');
    }
}
