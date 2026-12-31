<?php

namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\ExamSession;
use App\Models\UkkPackage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AssessmentController extends Controller
{
    private function error($message, $code) {
        return response()->json([
            'status' => 'error',
            'message' => $message
        ], $code);
    }

    private function diLuarTanggal($session) {
        $hariIni = now('Asia/Jakarta')->toDateString();

        return $hariIni < $session->start_date || $hariIni > $session->end_date;
    }

    private function hitungLulus($package, $items) {
        $idLulus = collect($items)->where('is_competent', true)->pluck('element_id');
        $utama = $package->elements->where('type', 'MAIN');
        $pendukung = $package->elements->where('type', 'SUPPORTING');

        return [
            $utama->whereIn('id', $idLulus)->count(), $utama->count(),
            $pendukung->whereIn('id', $idLulus)->count(), $pendukung->count()
        ];
    }

    private function tentukanPredikat($utamaLulus, $totalUtama, $pendukungLulus, $totalPendukung, $skor, $nilaiMin) {
        $belum = ['conclusion' => 'BELUM_KOMPETEN', 'min' => 0, 'max' => $nilaiMin - 1];

        if ($utamaLulus < $totalUtama || $skor < $nilaiMin) {
            return $belum;
        }

        if ($pendukungLulus == $totalPendukung) {
            return ['conclusion' => 'SANGAT_KOMPETEN', 'min' => max(91, $nilaiMin), 'max' => 100];
        }

        if ($pendukungLulus >= ceil($totalPendukung / 2)) {
            return ['conclusion' => 'KOMPETEN', 'min' => max(75, $nilaiMin), 'max' => 90];
        }

        if ($nilaiMin <= 74) {
            return ['conclusion' => 'CUKUP_KOMPETEN', 'min' => $nilaiMin, 'max' => 74];
        }
        return $belum;
    }

    public function show($id) {
        $assessment = Assessment::with('items.element', 'participant.classroom.major', 'assessor')->findOrFail($id);
        $package = UkkPackage::find($assessment->package_id);

        return response()->json([
            'status' => 'success', 
            'data' => $assessment, 
            'package' => $package
        ], 200);
    }

    public function externalValidate(Request $req, $id) {
        $data = $req->validate([
            'external_validation_status' => 'required|in:VALIDATED,REVISED',
            'external_correction_notes' => 'required_if:external_validation_status,REVISED|nullable|string',
            'final_score' => 'nullable|integer|between:0,100',
        ]);

        $assessment = Assessment::findOrFail($id);
        $session = ExamSession::find($assessment->session_id);

        if ($session->approval_status !== 'VALIDATED' || $req->user()->id != $session->external_assessor_id) {
            return $this->error('Anda tidak boleh memvalidasi penilaian ini', 403);
        }

        if ($this->diLuarTanggal($session)) {
            return $this->error('Di luar rentang tanggal sesi', 403);
        }

        if ($assessment->assessor_slot !== 'PENILAI_1' || $assessment->status !== 'FINAL' || $assessment->external_validation_status !== 'PENDING') {
            return $this->error('Penilaian ini tidak bisa divalidasi', 409);
        }

        if ($data['external_validation_status'] === 'REVISED' && isset($data['final_score'])) {
            $package = UkkPackage::with('elements')->find($assessment->package_id);
            [$a, $b, $c, $d] = $this->hitungLulus($package, $assessment->items->toArray());

            $hasil = $this->tentukanPredikat($a, $b, $c, $d, $data['final_score'], $package->min_passing_score);
            
            if ($data['final_score'] < $hasil['min'] || $data['final_score'] > $hasil['max']) {
                return $this->error("Skor harus {$hasil['min']}-{$hasil['max']}", 422);
            }

            $assessment->final_score = $data['final_score'];
            $assessment->conclusion = $hasil['conclusion'];
        }

        $assessment->external_validation_status = $data['external_validation_status'];
        $assessment->external_correction_notes = $data['external_correction_notes'] ?? null;
        $assessment->external_validated_at = now();
        $assessment->save();

        return response()->json([
            'status' => 'success',
            'data' => $assessment
        ], 200);
    }

    public function store(Request $req) {
        $data = $req->validate([
            'session_id' => 'required|exists:exam_sessions,id',
            'participant_id' => 'required|exists:participants,id',
            'package_id' => 'required|exists:ukk_packages,id',
            'assessor_slot' => 'required|in:PENILAI_1,PENILAI_2',
            'final_score' => 'required|integer|between:0,100',
            'status' => 'required|in:DRAFT,FINAL',
            'items' => 'required|array',
            'items.*.element_id' => 'required|integer|distinct',
            'items.*.is_competent' => 'required|boolean',
            'items.*.note_type' => 'in:NONE,POSITIVE,NEGATIVE',
            'items.*.note' => 'nullable|string',
        ]);

        $session = ExamSession::find($data['session_id']);
        $userId = $req->user()->id;

        if ($session->approval_status !== 'VALIDATED') {
            return $this->error('Sesi belum divalidasi', 403);
        }

        $slot = null;

        if ($userId == $session->internal_assessor_id) $slot = 'PENILAI_1';
        if ($userId == $session->external_assessor_id) $slot = 'PENILAI_2';

        if ($slot !== $data['assessor_slot']) {
            return $this->error('Anda bukan penguji untuk slot ini', 403);
        }

        if ($slot === 'PENILAI_2' && !$session->external_present) {
            return $this->error('Gunakan validasi eksternal', 403);
        }

        if ($this->diLuarTanggal($session)) {
            return $this->error('Di luar rentang tanggal sesi', 403);
        }

        if (!$session->participants()->where('participants.id', $data['participant_id'])->exists()) {
            return $this->error('Peserta tidak ada di sesi ini', 403);
        }

        if ($session->package_id != $data['package_id']) {
            return $this->error('Paket tidak sesuai sesi', 422);
        }

        $assessment = Assessment::where('session_id', $session->id)->where('participant_id', $data['participant_id'])->where('assessor_slot', $slot)->first();

        if ($assessment && $assessment->status === 'FINAL') {
            return $this->error('Slot already filled or participant already passed', 409);
        }

        $package = UkkPackage::with('elements')->find($session->package_id);
        $idDikirim = collect($data['items'])->pluck('element_id');

        if ($idDikirim->diff($package->elements->pluck('id'))->isNotEmpty()) {
            return $this->error('Ada elemen yang bukan milik paket ini', 422);
        }

        if ($data['status'] === 'FINAL' && $idDikirim->count() < $package->elements->count()) {
            return $this->error('Semua elemen wajib diisi', 422);
        }

        [$utamaLulus, $totalUtama, $pendukungLulus, $totalPendukung] = $this->hitungLulus($package, $data['items']);

        $hasil = $this->tentukanPredikat($utamaLulus, $totalUtama, $pendukungLulus, $totalPendukung, $data['final_score'], $package->min_passing_score);

        if ($data['status'] === 'FINAL' && ($data['final_score'] < $hasil['min'] || $data['final_score'] > $hasil['max'])) {
            return $this->error("Skor untuk {$hasil['conclusion']} harus {$hasil['min']}-{$hasil['max']}", 422);
        }

        $assessment = DB::transaction(function () use ($data, $assessment, $session, $userId, $hasil, $utamaLulus, $pendukungLulus) {
            if (!$assessment) {
                $assessment = new Assessment();
                $assessment->assessment_code = 'TMP-' . uniqid();
            }

            $percobaanLama = Assessment::where('participant_id', $data['participant_id'])->where('session_id', '!=', $session->id)->max('attempt_number');

            $assessment->session_id = $session->id;
            $assessment->participant_id = $data['participant_id'];
            $assessment->package_id = $session->package_id;
            $assessment->assessor_id = $userId;
            $assessment->assessor_slot = $data['assessor_slot'];
            $assessment->attempt_number = $percobaanLama + 1;
            $assessment->main_passed_count = $utamaLulus;
            $assessment->supporting_passed_count = $pendukungLulus;
            $assessment->conclusion = $hasil['conclusion'];
            $assessment->final_score = $data['final_score'];
            $assessment->status = $data['status'];
            $assessment->save();

            $assessment->assessment_code = 'UKK-' . now('Asia/Jakarta')->format('ymd') . '-' . str_pad($assessment->id, 4, '0', STR_PAD_LEFT);
            $assessment->save();
            $assessment->items()->delete();
            $assessment->items()->createMany($data['items']);

            return $assessment;
        });

        return response()->json([
            'status' => 'success',
            'message' => $data['status'] === 'FINAL' ? 'Assessment finalized successfully' : 'Assessment saved as draft',
            'data' => $assessment->toArray() + [
                'allowed_score_range' => ['min' => $hasil['min'], 'max' => $hasil['max']],
            ],
        ], 201);
    }

    public function draft(Request $req, $id, $participantId) {
        $draft = Assessment::with('items')
            ->where('session_id', $id)
            ->where('participant_id', $participantId)
            ->where('assessor_id', $req->user()->id)
            ->where('status', 'DRAFT')
            ->first();

        return response()->json(['status' => 'success', 'data' => $draft], 200);
    }
}
