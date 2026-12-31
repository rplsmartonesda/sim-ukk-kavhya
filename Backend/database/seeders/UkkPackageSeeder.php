<?php

namespace Database\Seeders;

use App\Models\Major;
use App\Models\UkkPackage;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UkkPackageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $package = UkkPackage::create([
            'major_id' => Major::where('code', 'TP')->value('id'),
            'academic_year' => '2025/2026',
            'package_code' => 'P4-25/26',
            'competency_code' => 'KM25.2.1.1',
            'task_title' => 'Operator Mesin Bubut',
            'duration_hours' => 7,
            'min_passing_score' => 61,
        ]);

        $utama = [
            'Mengikuti praktek-praktek kerja yang aman',
            'Mengikuti prosedur keadaan darurat',
            'Melaksanakan tanggung jawab pada kualitas pekerjaan sendiri',
            'Menggunakan bermacam-macam alat pengukur untuk mengukur/menentukan dimensi',
            'Menginterpretasikan gambar teknik',
            'Menyelesaikan pekerjaan dengan perkakas tangan',
            'Memelihara perkakas tangan',
            'Memasang alat potong dan perlengkapannya',
            'Melaksanakan proses pemesinan',
            'Mengukur benda kerja',
            'Membersihkan mesin',
        ];

        $pendukung = [
            'Melaporkan bahaya-bahaya ditempat kerja',
            'Menerapkan standar prosedur kualitas ditempat kerja pada pekerjaan sendiri',
            'Memelihara alat pengukur',
            'Memilih gambar teknik',
            'Menyiapkan Perkakas Tangan',
            'Menentukan persyaratan pekerjaan',
            'Menentukan langkah pekerjaan',
        ];

        // $elements = [
        //     'MAIN' => [
                
        //     ],
        //     'SUPPORTING' => [
        //         'Melaporkan bahaya-bahaya ditempat kerja',
        //         'Menerapkan standar prosedur kualitas ditempat kerja pada pekerjaan sendiri',
        //         'Memelihara alat pengukur',
        //         'Memilih gambar teknik',
        //         'Menyiapkan Perkakas Tangan',
        //         'Menentukan persyaratan pekerjaan',
        //         'Menentukan langkah pekerjaan',
        //     ],
        // ];

        // foreach ($elements as $type => $list) {
        //     foreach ($list as $i => $description) {
        //         $package->elements()->create([
        //             'type' => $type,
        //             'sort_order' => $i + 1,
        //             'description' => $description,
        //         ]);
        //     }
        // }

        foreach ($utama as $i => $deskripsi) {
            $package->elements()->create([
                'type' => 'MAIN',
                'sort_order' => $i + 1,
                'description' => $deskripsi,
            ]);
        }
        foreach ($pendukung as $i => $deskripsi) {
            $package->elements()->create([
                'type' => 'SUPPORTING',
                'sort_order' => $i + 1,
                'description' => $deskripsi,
            ]);
        }
    }
}
