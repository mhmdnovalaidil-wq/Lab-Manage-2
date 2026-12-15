<?php

use App\Http\Controllers\LabApiController;
use Illuminate\Support\Facades\Route;

// All Lab Data
Route::get('/all', [LabApiController::class, 'getAll']);

// Computers
Route::get('/computers', [LabApiController::class, 'getComputers']);
Route::post('/computers', [LabApiController::class, 'storeComputer']);
Route::put('/computers/{id}', [LabApiController::class, 'updateComputer']);
Route::delete('/computers/{id}', [LabApiController::class, 'destroyComputer']);

// Schedules (Jadwal)
Route::get('/schedules', [LabApiController::class, 'getSchedules']);
Route::post('/schedules', [LabApiController::class, 'storeSchedule']);
Route::put('/schedules/{id}', [LabApiController::class, 'updateSchedule']);
Route::delete('/schedules/{id}', [LabApiController::class, 'destroySchedule']);

// Borrows (Peminjaman)
Route::get('/borrows', [LabApiController::class, 'getBorrows']);
Route::post('/borrows', [LabApiController::class, 'storeBorrow']);
Route::put('/borrows/{id}', [LabApiController::class, 'updateBorrow']);
Route::post('/borrows/{id}/verify', [LabApiController::class, 'verifyBorrow']);
Route::delete('/borrows/{id}', [LabApiController::class, 'destroyBorrow']);

// Damages (Kerusakan)
Route::get('/damages', [LabApiController::class, 'getDamages']);
Route::post('/damages', [LabApiController::class, 'storeDamage']);
Route::put('/damages/{id}', [LabApiController::class, 'updateDamage']);
Route::delete('/damages/{id}', [LabApiController::class, 'destroyDamage']);

// Inventory
Route::get('/inventory', [LabApiController::class, 'getInventory']);
Route::post('/inventory', [LabApiController::class, 'storeInventory']);
Route::put('/inventory/{id}', [LabApiController::class, 'updateInventory']);
Route::delete('/inventory/{id}', [LabApiController::class, 'destroyInventory']);

// History
Route::get('/history', [LabApiController::class, 'getHistory']);
Route::delete('/history/{id}', [LabApiController::class, 'destroyHistory']);

