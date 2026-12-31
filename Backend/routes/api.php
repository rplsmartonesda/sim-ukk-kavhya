<?php

use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClassroomController;
use App\Http\Controllers\MajorController;
use App\Http\Controllers\PackageController;
use App\Http\Controllers\ParticipantController;
use App\Http\Controllers\RecapController;
use App\Http\Controllers\SessionController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
// use Illuminate\Support\Facades\Session;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/majors', [MajorController::class, 'index']);
    Route::get('/classrooms', [ClassroomController::class, 'index']);
    Route::get('/packages', [PackageController::class, 'index']);
    Route::get('/packages/{id}', [PackageController::class, 'show']);
    Route::get('/participants', [ParticipantController::class, 'index']);
    Route::get('/sessions', [SessionController::class, 'index']);
    Route::get('/assessments/{id}', [AssessmentController::class, 'show']);
    Route::get('/recap', [RecapController::class, 'index']);

    Route::middleware(['role:KAPRODI'])->group(function () {
        Route::post('/sessions', [SessionController::class, 'store']);
        Route::post('/remedials', [RecapController::class, 'remedial']);
        Route::get('/assessors', [SessionController::class, 'assessors']);
    });

    Route::middleware(['role:ASSESSOR'])->group(function () {
        Route::post('/assessments', [AssessmentController::class, 'store']);
        Route::put('/assessments/{id}/externalvalidate', [AssessmentController::class, 'externalValidate']);
        Route::get('/sessions/{id}/participants/{participantId}/draft', [AssessmentController::class, 'draft']);
    });

    Route::middleware(['role:KURIKULUM'])->group(function () {
        Route::post('/classrooms', [ClassroomController::class, 'store']);
        Route::post('/packages/{id}/elements', [PackageController::class, 'addElement']);
        Route::put('/packages/{id}/min-score', [PackageController::class, 'updateMinScore']);
        Route::put('/sessions/{id}/validate', [SessionController::class, 'approve']);

        Route::post('/majors', [MajorController::class, 'store']);
        Route::put('/majors/{id}', [MajorController::class, 'update']);
        Route::delete('/majors/{id}', [MajorController::class, 'destroy']);

        Route::put('/classrooms/{id}', [ClassroomController::class, 'update']);
        Route::delete('/classrooms/{id}', [ClassroomController::class, 'destroy']);

        Route::post('/packages', [PackageController::class, 'store']);
        Route::put('/packages/{id}', [PackageController::class, 'update']);
        Route::delete('/packages/{id}', [PackageController::class, 'destroy']);

        Route::put('/elements/{id}', [PackageController::class, 'updateElement']);
        Route::delete('/elements/{id}', [PackageController::class, 'destroyElement']);

        Route::post('/participants', [ParticipantController::class, 'store']);
        Route::put('/participants/{id}', [ParticipantController::class, 'update']);
        Route::delete('/participants/{id}', [ParticipantController::class, 'destroy']);
    });
});
