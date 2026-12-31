<?php

namespace App\Http\Controllers;

use App\Models\ExamSession;
use App\Models\Participant;
use Illuminate\Http\Request;

class RecapController extends Controller
{

    private function error($message, $code) {
        return response()->json([
            'status' => 'error',
            'message' => $message
        ], $code);
    }

    private function hitungHasil($peserta) {
        $session = $peserta->sessions()->where('approval_status', '!=', 'REJECTED')->orderByDesc('exam_sessions.id')->first();

        $p1 = null;
        $p2 = null;

        if ($session) {
            $nilai = $peserta->assessments()->where('session_id', $session->id)->where('status', 'FINAL')->get();
            $p1 = $nilai->firstWhere('assessor_slot', 'PENILAI_1');
            $p2 = $nilai->firstWhere('assessor_slot', 'PENILAI_2');
        }

        $selesai = $p1 && ($p1->external_validation_status !== 'PENDING' || $session->external_present && $p2);

        $rataRata = null;
        $predikat = null;
        $selisih = null;

        if ($p1 && $p2) {
            $selisih = abs($p1->final_score - $p2->final_score);
        }

        if ($selesai) {
            $rataRata = $p2 ? ($p1->final_score + $p2->final_score) / 2 : $p1->final_score;

            $urutan = ['BELUM_KOMPETEN', 'CUKUP_KOMPETEN', 'KOMPETEN', 'SANGAT_KOMPETEN'];
            $predikat = $p1->conclusion;

            if ($p2 && array_search($p2->conclusion, $urutan) < array_search($predikat, $urutan)) {
                $predikat = $p2->conclusion;
            }

            if ($rataRata < $peserta->package->min_passing_score) {
                $predikat = 'BELUM_KOMPETEN';
            }
        }

        return [
            'completion_status' => $selesai ? 'SELESAI' : 'BELUM_SELESAI',
            'penilai_1' => $p1 ? ['id' => $p1->id, 'validation_status' => $p1->external_validation_status, 'assessor_name' => $p1->assessor->name, 'conclusion' => $p1->conclusion, 'final_score' => $p1->final_score] : null,
            'penilai_2' => $p2 ? ['id' => $p2->id, 'assessor_name' => $p2->assessor->name, 'conclusion' => $p2->conclusion, 'final_score' => $p2->final_score] : null,
            'average_score' => $rataRata,
            'final_conclusion' => $predikat,
            'score_difference' => $selisih,
            'needs_review' => $selisih > 10,
        ];
    }

    public function index(Request $req) {
        $query = Participant::with('classroom');

        if ($req->classroom_id) {
            $query->where('classroom_id', $req->classroom_id);
        }
        if ($req->package_id) {
            $query->where('package_id', $req->package_id);
        }

        $rekap = [];
        $selesai = 0;
        $lulus = 0;
        $remedial = 0;
        $perluReview = 0;

        foreach ($query->orderBy('absen_no')->get() as $peserta) {
            $hasil = $this->hitungHasil($peserta);

            if ($req->conclusion && $hasil['final_conclusion'] != $req->conclusion) continue;

            if ($hasil['completion_status'] === 'SELESAI') {
                $selesai++;

                if ($hasil['final_conclusion'] === 'BELUM_KOMPETEN') {
                    $remedial++;
                } else {
                    $lulus++;
                }
            }
            if ($hasil['needs_review']) $perluReview++;

            $rekap[] = [
                'participant' => [
                    'id' => $peserta->id,
                    'nisn' => $peserta->nisn,
                    'name' => $peserta->name,
                    'class_name' => $peserta->classroom->name,
                ],
                'attempt_number' => $peserta->sessions()->where('approval_status', '!=', 'REJECTED')->count(),
            ] + $hasil;
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'summary' => [
                    'total_participants' => count($rekap),
                    'completed' => $selesai,
                    'passed' => $lulus,
                    'remedial' => $remedial,
                    'needs_review' => $perluReview,
                ],
                'recap' => $rekap,
            ]
        ], 200);
    }

    public function remedial(Request $req) {
        $data = $req->validate([
            'session_name' => 'required|string',
            'package_id' => 'required|exists:ukk_packages,id',
            'classroom_id' => 'required|exists:classrooms,id',
            'internal_assessor_id' => 'required|exists:users,id,assessor_type,INTERNAL',
            'external_assessor_id' => 'required|exists:users,id,assessor_type,EXTERNAL',
            'start_date' => 'required|date_format:Y-m-d',
            'end_date' => 'required|date_format:Y-m-d|after_or_equal:start_date',
            'external_present' => 'required|boolean',
            'participant_ids' => 'required|array',
            'participant_ids.*' => 'exists:participants,id',
        ]);

        foreach (Participant::find($data['participant_ids']) as $peserta) {
            if ($peserta->classroom->major_id != $req->user()->major_id) {
                return $this->error('Bukan jurusan Anda', 403);
            }

            if ($peserta->classroom_id != $data['classroom_id'] || $peserta->package_id != $data['package_id']) {
                return $this->error('Kelas atau paket tidak sesuai', 422);
            }

            if ($this->hitungHasil($peserta)['final_conclusion'] !== 'BELUM_KOMPETEN') {
                return $this->error($peserta->name . ' tidak perlu remedial', 409);
            }
        }
        $ids = $data['participant_ids'];
        unset($data['participant_ids']);
        $data['mapped_by'] = $req->user()->id;
        $data['is_remedial'] = true;

        $session = ExamSession::create($data);
        $session->participants()->attach($ids);

        return response()->json([
            'status' => 'success',
            'data' => $session
        ], 201);
    }
}
