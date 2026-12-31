<?php

namespace Database\Seeders;

use App\Models\Classroom;
use App\Models\Participant;
use App\Models\UkkPackage;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ParticipantSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $classroomId = Classroom::where('name', 'XII TPM 1')->value('id');
        $packageId = UkkPackage::where('package_code', 'P4-25/26')->value('id');

        $names = ['Budi Santoso', 'Citra Lestari', 'Dimas Pratama', 'Eko Saputra', 'Fajar Nugroho',
            'Gilang Ramadhan', 'Hadi Wibowo', 'Indra Kurniawan', 'Joko Susilo', 'Kevin Ardiansyah'];

        foreach ($names as $i => $name) {
            Participant::create([
                'nisn' => '00812345' . (67 + $i),
                'absen_no' => $i + 1,
                'name' => $name,
                'classroom_id' => $classroomId,
                'package_id' => $packageId,
            ]);
        }
    }
}
