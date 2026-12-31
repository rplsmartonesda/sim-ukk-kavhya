<?php

namespace App\Http\Controllers;

use App\Models\Classroom;
use App\Models\ExamSession;
use App\Models\Participant;
use Illuminate\Http\Request;

class ClassroomController extends Controller
{
    public function index(Request $req) {
        $query = Classroom::query();

        if ($req->major_id) {
            $query->where('major_id', $req->major_id);
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->get()
        ], 200);
    }

    public function store(Request $req) {
        $data = $req->validate([
            'major_id' => 'required|exists:majors,id',
            'name' => 'required|string|unique:classrooms,name',
            'academic_year' => 'required|string',
        ]);

        $classroom = Classroom::create($data);

        return response()->json([
            'status' => 'success',
            'data' => $classroom,
        ], 201);
    }

    public function update(Request $req, $id) {
    $classroom = Classroom::findOrFail($id);

    $data = $req->validate([
        'major_id' => 'required|exists:majors,id',
        'name' => "required|string|unique:classrooms,name,$id",
        'academic_year' => 'required|string',
    ]);
    $classroom->update($data);

    return response()->json(['status' => 'success', 'data' => $classroom], 200);
}

public function destroy($id) {
    $classroom = Classroom::findOrFail($id);

    if (Participant::where('classroom_id', $id)->exists() || ExamSession::where('classroom_id', $id)->exists()) {
        return response()->json(['status' => 'error', 'message' => 'Kelas masih dipakai'], 409);
    }

    $classroom->delete();

    return response()->json(['status' => 'success', 'message' => 'Kelas dihapus'], 200);
}
}
