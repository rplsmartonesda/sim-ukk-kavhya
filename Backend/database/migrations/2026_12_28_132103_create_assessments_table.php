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
        Schema::create('assessments', function (Blueprint $table) {
            $table->id();
            $table->string('assessment_code')->unique();
            $table->foreignId('session_id')->constrained('exam_sessions');
            $table->foreignId('participant_id')->constrained();
            $table->foreignId('package_id')->constrained('ukk_packages');
            $table->foreignId('assessor_id')->constrained('users');
            $table->enum('assessor_slot', ['PENILAI_1', 'PENILAI_2']);
            $table->unsignedInteger('attempt_number')->default(1);
            $table->unsignedInteger('main_passed_count');
            $table->unsignedInteger('supporting_passed_count');
            $table->enum('conclusion', ['SANGAT_KOMPETEN', 'KOMPETEN', 'CUKUP_KOMPETEN', 'BELUM_KOMPETEN']);
            $table->unsignedInteger('final_score');
            $table->enum('status', ['DRAFT', 'FINAL'])->default('DRAFT');
            $table->enum('external_validation_status', ['PENDING', 'VALIDATED', 'REVISED'])->default('PENDING');
            $table->text('external_correction_notes')->nullable();
            $table->timestamp('external_validated_at')->nullable();
            $table->timestamps();
            $table->unique(['session_id', 'participant_id', 'attempt_number', 'assessor_slot'], 'assessment_slot_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assessments');
    }
};
