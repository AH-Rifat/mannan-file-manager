<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaFileController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\PasswordController;
use App\Http\Controllers\ProfileController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware(['web', 'throttle:5,1']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', fn (Request $request) => $request->user());

    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::delete('/profile', [ProfileController::class, 'destroy']);
    Route::post('/profile/photo', [ProfileController::class, 'updatePhoto']);
    Route::delete('/profile/photo', [ProfileController::class, 'destroyPhoto']);

    Route::get('/files', [MediaFileController::class, 'index']);
    Route::post('/files', [MediaFileController::class, 'store']);
    Route::delete('/files/{mediaFile}', [MediaFileController::class, 'destroy'])->whereNumber('mediaFile');

    Route::apiResource('notes', NoteController::class)->whereNumber('note');

    Route::put('/password', [PasswordController::class, 'update'])->middleware('throttle:6,1');
});
