<?php

namespace Database\Seeders;

use App\Models\Major;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $tpId = Major::where('code', 'TP')->value('id');

        $users = [
            ['Waka Kurikulum', 'kurikulum', 'KURIKULUM', null, null],
            ['Kaprodi Pemesinan', 'kaprodi_tp', 'KAPRODI', null, $tpId],
            ['Drs. Hendra (Internal)', 'penilai1', 'ASSESSOR', 'INTERNAL', null],
            ['Ir. Wijaya (DUDI)', 'penilai2', 'ASSESSOR', 'EXTERNAL', null],
        ];

        foreach ($users as [$name, $username, $role, $type, $majorId]) {
            User::create([
                'name' => $name,
                'username' => $username,
                'password' => 'password123', // otomatis di-hash oleh cast di model
                'role' => $role,
                'assessor_type' => $type,
                'major_id' => $majorId,
            ]);
        }
    }
}
