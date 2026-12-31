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
        Schema::create('competency_elements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')->constrained('ukk_packages')->cascadeOnDelete();
            $table->enum('type', ['MAIN', 'SUPPORTING']);
            $table->unsignedInteger('sort_order');
            $table->text('description');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('competency_elements');
    }
};
