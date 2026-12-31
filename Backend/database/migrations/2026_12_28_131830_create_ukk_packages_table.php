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
        Schema::create('ukk_packages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('major_id')->constrained();
            $table->string('academic_year');
            $table->string('package_code');
            $table->string('competency_code');
            $table->string('task_title');
            $table->unsignedInteger('duration_hours');
            $table->unsignedInteger('min_passing_score')->default(61);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ukk_packages');
    }
};
