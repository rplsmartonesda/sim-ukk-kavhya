<?php

namespace Database\Seeders;

use App\Models\Classroom;
use App\Models\Major;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ClassroomSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (['TP' => 'XII TPM 1', 'RPL' => 'XII RPL 1', 'TKR' => 'XII TKR 1'] as $code => $name) {
            Classroom::create([
                'major_id' => Major::where('code', $code)->value('id'),
                'name' => $name,
                'academic_year' => '2025/2026',
            ]);
        }
    }
}
