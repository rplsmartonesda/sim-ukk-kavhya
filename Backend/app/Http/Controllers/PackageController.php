<?php

namespace App\Http\Controllers;

use App\Models\AssessmentItem;
use App\Models\CompetencyElement;
use App\Models\ExamSession;
use App\Models\Participant;
use App\Models\UkkPackage;
use Illuminate\Http\Request;

class PackageController extends Controller
{
    public function index(Request $req) {
        $package = UkkPackage::with('elements')->get();

        return response()->json([
            'status' => 'success',
            'data' => $package
        ], 200);
    }
    public function show(Request $req, $id) {
        $package = UkkPackage::with('elements')->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $package,
        ], 200);
    }

    public function updateMinScore(Request $req, $id) {
        $data = $req->validate([
            'min_passing_score' => 'required|integer|between:1,100'
        ]);

        $package = UkkPackage::findOrFail($id);

        $package->update($data);

        return response()->json([
            'status' => 'success',
            'data' => $package,
        ], 200);
    }

    public function addElement(Request $req, $id) {
        $data = $req->validate([
            'type' => 'required|in:MAIN,SUPPORTING',
            'sort_order' => 'required|integer|min:1',
            'description' => 'required|string',
        ]);

        $element = UkkPackage::findOrFail($id)->elements()->create($data);

        return response()->json([
            'status' => 'success',
            'data' => $element,
        ], 201);
    }

    private function aturanPaket() {
    return [
        'major_id' => 'required|exists:majors,id',
        'academic_year' => 'required|string',
        'package_code' => 'required|string',
        'competency_code' => 'required|string',
        'task_title' => 'required|string',
        'duration_hours' => 'required|integer|min:1',
        'min_passing_score' => 'required|integer|between:1,100',
        'is_active' => 'required|boolean',
    ];
}

public function store(Request $req) {
    $package = UkkPackage::create($req->validate($this->aturanPaket()));

    return response()->json(['status' => 'success', 'data' => $package], 201);
}

public function update(Request $req, $id) {
    $package = UkkPackage::findOrFail($id);
    $package->update($req->validate($this->aturanPaket()));

    return response()->json(['status' => 'success', 'data' => $package], 200);
}

public function destroy($id) {
    $package = UkkPackage::findOrFail($id);

    if (Participant::where('package_id', $id)->exists() || ExamSession::where('package_id', $id)->exists()) {
        return response()->json(['status' => 'error', 'message' => 'Paket masih dipakai'], 409);
    }

    $package->delete(); // elemennya ikut terhapus (cascade)

    return response()->json(['status' => 'success', 'message' => 'Paket dihapus'], 200);
}

public function updateElement(Request $req, $id) {
    $element = CompetencyElement::findOrFail($id);

    $data = $req->validate([
        'type' => 'required|in:MAIN,SUPPORTING',
        'sort_order' => 'required|integer|min:1',
        'description' => 'required|string',
    ]);
    $element->update($data);

    return response()->json(['status' => 'success', 'data' => $element], 200);
}

public function destroyElement($id) {
    $element = CompetencyElement::findOrFail($id);

    if (AssessmentItem::where('element_id', $id)->exists()) {
        return response()->json(['status' => 'error', 'message' => 'Elemen sudah dipakai dalam penilaian'], 409);
    }

    $element->delete();

    return response()->json(['status' => 'success', 'message' => 'Elemen dihapus'], 200);
}
}
