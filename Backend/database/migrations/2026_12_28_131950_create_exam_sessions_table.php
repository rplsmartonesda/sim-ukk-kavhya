<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('exam_sessions', function (Blueprint $table) {
            $table->id();
            $table->string('session_name');
            $table->foreignId('package_id')->constrained('ukk_packages');
            $table->foreignId('classroom_id')->constrained();
            $table->foreignId('internal_assessor_id')->constrained('users');
            $table->foreignId('external_assessor_id')->constrained('users');
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('external_present')->default(true);
            $table->enum('approval_status', ['PENDING_VALIDATION', 'VALIDATED', 'REJECTED'])->default('PENDING_VALIDATION');
            $table->foreignId('mapped_by')->constrained('users');
            $table->foreignId('approved_by')->nullable()->constrained('users');
            $table->boolean('is_remedial')->default(false);  
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exam_sessions');
    }
};
