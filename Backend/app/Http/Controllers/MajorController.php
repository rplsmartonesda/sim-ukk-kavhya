<?php

namespace App\Http\Controllers;

use App\Models\Classroom;
use App\Models\Major;
use App\Models\UkkPackage;
use App\Models\User;
use Illuminate\Http\Request;

class MajorController extends Controller
{
    public function index(Request $req) {
        $data = Major::all();

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ], 200);
    }

    public function store(Request $req) {
    $data = $req->validate([
        'code' => 'required|string|unique:majors,code',
        'name' => 'required|string',
    ]);

    return response()->json(['status' => 'success', 'data' => Major::create($data)], 201);
}

public function update(Request $req, $id) {
    $major = Major::findOrFail($id);

    $data = $req->validate([
        'code' => "required|string|unique:majors,code,$id", // abaikan kode miliknya sendiri
        'name' => 'required|string',
    ]);
    $major->update($data);

    return response()->json(['status' => 'success', 'data' => $major], 200);
}

public function destroy($id) {
    $major = Major::findOrFail($id);

    $dipakai = Classroom::where('major_id', $id)->exists()
        || UkkPackage::where('major_id', $id)->exists()
        || User::where('major_id', $id)->exists();

    if ($dipakai) {
        return response()->json(['status' => 'error', 'message' => 'Jurusan masih dipakai'], 409);
    }

    $major->delete();

    return response()->json(['status' => 'success', 'message' => 'Jurusan dihapus'], 200);
}
}
