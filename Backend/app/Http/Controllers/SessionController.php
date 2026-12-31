<?php

namespace App\Http\Controllers;

use App\Models\Classroom;
use App\Models\ExamSession;
use App\Models\Participant;
use App\Models\UkkPackage;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SessionController extends Controller
{
    public function index(Request $req) {
        $session = ExamSession::with('participants')->get();

        return response()->json([
            'status' => 'success',
            'data' => $session,
        ], 200);
    }

    public function store(Request $req) {
        $data = $req->validate([
            'session_name' => 'required|string',
            'package_id' => 'required|exists:ukk_packages,id',
            'classroom_id' => 'required|exists:classrooms,id',
            'internal_assessor_id' => 'required|exists:users,id,assessor_type,INTERNAL',
            'external_assessor_id' => 'required|exists:users,id,assessor_type,EXTERNAL',
            'start_date' => 'required|date_format:Y-m-d',
            'end_date' => 'required|date_format:Y-m-d|after_or_equal:start_date',
            'external_present' => 'required|boolean',
            'absen_from' => 'required|integer|min:1',
            'absen_to' => 'required|integer|gte:absen_from',
        ]);

        $majorId = $req->user()->major_id;
        $package = UkkPackage::find($data['package_id']);
        $classroom = Classroom::find($data['classroom_id']);

        if ($package->major_id != $majorId || $classroom->major_id != $majorId) {
            return response()->json([
                'status' => 'error',
                'message' => 'Not your major',
            ], 403);
        }

        $participants = Participant::where('classroom_id', $data['classroom_id'])
        ->where('package_id', $data['package_id'])
        ->where('absen_no', '>=', $data['absen_from'])
        ->where('absen_no', '<=', $data['absen_to'])->get();

        if ($participants->isEmpty()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Participant not found',
            ], 422);
        }

        foreach ($participants as $participant) {
            $punyaSesi = $participant->sessions()->where('approval_status', '!=', 'REJECTED')->exists();

            if ($punyaSesi) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Slot already filled or participant already passed'
                ], 409);
            }
        }

        unset($data['absen_from'], $data['absen_to']);
        $data['mapped_by'] = $req->user()->id;

        $session = ExamSession::create($data);
        $session->participants()->attach($participants->pluck('id'));

        $result = ExamSession::with('participants')->find($session->id);

        return response()->json([
                'status' => 'success',
                'data' => $result,
            ], 201);

        // abort_if($package->major_id != $majorId || $classroom->major_id != $majorId, 403, 'Bukan jurusan Anda');

        // $participants = Participant::where('classroom_id', $classroom->id)
        // ->where('package_id', $package->id)->whereBetween('absen_no', $data['absen_form'], $data['absen_to'])->get();

        // abort_if($participants->isEmpty(), 422, 'Tidak ada peserta di rentang absen itu');

        // $already = DB::table('exam_session_participants')
        // ->join('exam_sessions', 'exam_sessions.id', '=', 'exam_sessions_participants.session_id')
        // ->where('approval_status', '!=', 'REJECTED')
        // ->whereIn('participant_id', $participants->pluck('id'))
        // ->exists();
        // abort_if($already, 409, 'Ada peserta yang sudah punya sesi');

        // unset($data['absen_from'], $data['absen_to']);
        // $data['mapped_by'] = $req->user()->id;

        // $session = DB::transaction(function () use ($data, $participants) {
        //     $session = ExamSession::create($data);
        //     $session->participants()->attach($participants->pluck('id'));

        //     return $session;
        // });

        // return response()->json([
        //     'status' => 'success',
        //     'data' => $session->load('participants'),
        // ], 201);
    }

    public function approve(Request $req, $id) {
        $data = $req->validate([
            'approval_status' => 'required|in:VALIDATED,REJECTED',
        ]);

        $session = ExamSession::findOrFail($id);
        
        if ($session->approval_status !== 'PENDING_VALIDATION') {
            return response()->json([
                'status' => 'error',
                'message' => 'The session has been processed',
         ], 409);
        }
        // abort_if($session->approval_atatus !== 'PENDING_VALIDATION', 409, 'Sesi sudah diproses');

        $data['approved_by'] = $req->user()->id;
        $session->update($data);

        return response()->json([
            'status' => 'success',
            'data' => $session,
        ], 200);
    }

    public function assessors() {
        $data = User::where('role', 'ASSESSOR')->orderBy('name')->get(['id', 'name', 'assessor_type']);

        return response()->json(['status' => 'success', 'data' => $data], 200);
    }
}
