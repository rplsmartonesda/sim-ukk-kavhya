<?php

namespace App\Http\Controllers;

use App\Models\Classroom;
use App\Models\Participant;
use App\Models\UkkPackage;
use Illuminate\Http\Request;

class ParticipantController extends Controller
{
    public function index(Request $req) {
        $query = Participant::with('classroom');

        if ($req->classroom_id) {
            $query->where('classroom_id', $req->classroom_id);
        }
        if ($req->package_id) {
            $query->where('package_id', $req->package_id);
        }
        if ($req->search) {
            $query->where(function ($q) use ($req) {
                $q->where('name', 'like', "%{$req->search}%")->orWhere('nisn', 'like', "%{$req->search}%");
            });
        }

        $data = $query->orderBy('absen_no')->get();

        return response()->json([
            'status' => 'success',
            'data' => $data
        ], 200);
    }

    private function aturan($id = null) {
        return [
            'nisn' => "required|string|unique:participants,nisn,$id",
            'absen_no' => 'required|integer|min:1',
            'name' => 'required|string',
            'classroom_id' => 'required|exists:classrooms,id',
            'package_id' => 'required|exists:ukk_packages,id',
        ];
    }

    private function bedaJurusan($data) {
        return Classroom::find($data['classroom_id'])->major_id != UkkPackage::find($data['package_id'])->major_id;
    }

    private function error($message, $code) {
        return response()->json(['status' => 'error', 'message' => $message], $code);
    }

    public function store(Request $req) {
        $data = $req->validate($this->aturan());

        if ($this->bedaJurusan($data)) {
            return $this->error('Jurusan kelas dan paket tidak sama', 422);
        }

        return response()->json(['status' => 'success', 'data' => Participant::create($data)], 201);
    }

    public function update(Request $req, $id) {
        $participant = Participant::findOrFail($id);
        $data = $req->validate($this->aturan($id));

        if ($this->bedaJurusan($data)) {
            return $this->error('Jurusan kelas dan paket tidak sama', 422);
        }

        $pindah = $participant->classroom_id != $data['classroom_id'] || $participant->package_id != $data['package_id'];

        if ($pindah && $participant->sessions()->exists()) {
            return $this->error('Peserta sudah punya sesi, kelas dan paket tidak bisa diubah', 409);
        }

        $participant->update($data);

        return response()->json(['status' => 'success', 'data' => $participant], 200);
    }

    public function destroy($id) {
        $participant = Participant::findOrFail($id);

        if ($participant->sessions()->exists() || $participant->assessments()->exists()) {
            return $this->error('Peserta masih dipakai di sesi atau penilaian', 409);
        }

        $participant->delete();

        return response()->json(['status' => 'success', 'message' => 'Peserta dihapus'], 200);
    }
}
