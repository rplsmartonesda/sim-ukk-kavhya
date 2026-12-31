<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompetencyElement extends Model
{
     protected $table = 'competency_elements';

    protected $guarded = [];

    public function package() {
        return $this->belongsTo(UkkPackage::class);
    }

    public function assessmentItems() {
        return $this->hasMany(AssessmentItem::class, 'element_id');
    }
}
