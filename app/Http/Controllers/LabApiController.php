<?php

namespace App\Http\Controllers;

use App\Models\Computer;
use App\Models\Damage;
use App\Models\History;
use App\Models\Inventory;
use App\Models\Jadwal;
use App\Models\Peminjaman;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LabApiController extends Controller
{
    /**
     * Get all lab data at once for initial page load and synchronization.
     */
    public function getAll(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'computers' => Computer::all(),
            'schedules' => Jadwal::all(),
            'borrows' => Peminjaman::orderBy('id', 'desc')->get(),
            'damages' => Damage::all(),
            'inventory' => Inventory::all(),
            'history' => History::orderBy('date', 'desc')->get(),
        ]);
    }

    // ==========================================
    // Computers API
    // ==========================================
    public function getComputers(): JsonResponse
    {
        return response()->json(Computer::all());
    }

    public function storeComputer(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'spec' => 'required|string',
            'condition' => 'nullable|string',
            'status' => 'nullable|string',
        ]);

        $item = Computer::create($validated);
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function updateComputer(Request $request, $id): JsonResponse
    {
        $item = Computer::findOrFail($id);
        $validated = $request->validate([
            'name' => 'sometimes|string',
            'spec' => 'sometimes|string',
            'condition' => 'sometimes|string',
            'status' => 'sometimes|string',
        ]);

        $item->update($validated);
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function destroyComputer($id): JsonResponse
    {
        $item = Computer::findOrFail($id);
        $item->delete();
        return response()->json(['success' => true]);
    }

    // ==========================================
    // Schedules API
    // ==========================================
    public function getSchedules(): JsonResponse
    {
        return response()->json(Jadwal::all());
    }

    public function storeSchedule(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date' => 'required|string',
            'time' => 'required|string',
            'className' => 'required|string',
            'subject' => 'required|string',
            'teacher' => 'required|string',
            'borrowId' => 'nullable|integer',
            'isBorrow' => 'nullable|boolean',
        ]);

        $item = Jadwal::create($validated);
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function updateSchedule(Request $request, $id): JsonResponse
    {
        $item = Jadwal::findOrFail($id);
        $validated = $request->validate([
            'date' => 'sometimes|string',
            'time' => 'sometimes|string',
            'className' => 'sometimes|string',
            'subject' => 'sometimes|string',
            'teacher' => 'sometimes|string',
        ]);

        $item->update($validated);
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function destroySchedule($id): JsonResponse
    {
        $item = Jadwal::findOrFail($id);
        if ($item->borrowId) {
            $borrow = Peminjaman::find($item->borrowId);
            if ($borrow) {
                $borrow->update(['status' => 'Ditolak']);
            }
            History::where('borrowId', $item->borrowId)->delete();
        }
        $item->delete();
        return response()->json(['success' => true]);
    }

    // ==========================================
    // Borrows (Peminjaman) API
    // ==========================================
    public function getBorrows(): JsonResponse
    {
        return response()->json(Peminjaman::orderBy('id', 'desc')->get());
    }

    public function storeBorrow(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'applicant' => 'required|string',
            'className' => 'required|string',
            'date' => 'required|string',
            'time' => 'required|string',
            'pcs' => 'nullable|integer',
            'purpose' => 'required|string',
            'status' => 'nullable|string',
        ]);

        if (empty($validated['status'])) {
            $validated['status'] = 'Menunggu';
        }

        $borrow = Peminjaman::create($validated);

        if ($borrow->status === 'Disetujui') {
            $this->syncBorrowToScheduleAndHistory($borrow);
        }

        return response()->json(['success' => true, 'data' => $borrow]);
    }

    public function updateBorrow(Request $request, $id): JsonResponse
    {
        $borrow = Peminjaman::findOrFail($id);
        $validated = $request->validate([
            'applicant' => 'sometimes|string',
            'className' => 'sometimes|string',
            'date' => 'sometimes|string',
            'time' => 'sometimes|string',
            'pcs' => 'sometimes|integer',
            'purpose' => 'sometimes|string',
            'status' => 'sometimes|string',
        ]);

        $borrow->update($validated);

        $this->syncBorrowToScheduleAndHistory($borrow);

        return response()->json(['success' => true, 'data' => $borrow]);
    }

    public function verifyBorrow(Request $request, $id): JsonResponse
    {
        $borrow = Peminjaman::findOrFail($id);
        $status = $request->input('status', 'Disetujui');
        $borrow->update(['status' => $status]);

        $this->syncBorrowToScheduleAndHistory($borrow);

        return response()->json(['success' => true, 'data' => $borrow]);
    }

    public function destroyBorrow($id): JsonResponse
    {
        $borrow = Peminjaman::findOrFail($id);
        Jadwal::where('borrowId', $id)->delete();
        History::where('borrowId', $id)->delete();
        $borrow->delete();

        return response()->json(['success' => true]);
    }

    private function syncBorrowToScheduleAndHistory(Peminjaman $borrow): void
    {
        if ($borrow->status === 'Disetujui') {
            Jadwal::updateOrCreate(
                ['borrowId' => $borrow->id],
                [
                    'date' => $borrow->date,
                    'time' => $borrow->time,
                    'className' => $borrow->className,
                    'subject' => $borrow->purpose ?: 'Peminjaman Lab',
                    'teacher' => "{$borrow->applicant} (Peminjam)",
                    'isBorrow' => true,
                ]
            );

            History::updateOrCreate(
                ['borrowId' => $borrow->id],
                [
                    'date' => $borrow->date,
                    'className' => $borrow->className,
                    'person' => $borrow->applicant,
                    'purpose' => $borrow->purpose ?: 'Peminjaman Lab',
                    'pcs' => $borrow->pcs ?: 30,
                ]
            );
        } else {
            Jadwal::where('borrowId', $borrow->id)->delete();
            History::where('borrowId', $borrow->id)->delete();
        }
    }

    // ==========================================
    // Damages (Laporan Kerusakan) API
    // ==========================================
    public function getDamages(): JsonResponse
    {
        return response()->json(Damage::all());
    }

    public function storeDamage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'computer' => 'required|string',
            'type' => 'required|string',
            'desc' => 'required|string',
            'date' => 'required|string',
            'status' => 'nullable|string',
        ]);

        if (empty($validated['status'])) {
            $validated['status'] = 'Diproses';
        }

        $item = Damage::create($validated);
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function updateDamage(Request $request, $id): JsonResponse
    {
        $item = Damage::findOrFail($id);
        $validated = $request->validate([
            'computer' => 'sometimes|string',
            'type' => 'sometimes|string',
            'desc' => 'sometimes|string',
            'date' => 'sometimes|string',
            'status' => 'sometimes|string',
        ]);

        $item->update($validated);
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function destroyDamage($id): JsonResponse
    {
        $item = Damage::findOrFail($id);
        $item->delete();
        return response()->json(['success' => true]);
    }

    // ==========================================
    // Inventory API
    // ==========================================
    public function getInventory(): JsonResponse
    {
        return response()->json(Inventory::all());
    }

    public function storeInventory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'category' => 'required|string',
            'qty' => 'required|integer',
            'condition' => 'nullable|string',
            'location' => 'required|string',
        ]);

        $item = Inventory::create($validated);
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function updateInventory(Request $request, $id): JsonResponse
    {
        $item = Inventory::findOrFail($id);
        $validated = $request->validate([
            'name' => 'sometimes|string',
            'category' => 'sometimes|string',
            'qty' => 'sometimes|integer',
            'condition' => 'sometimes|string',
            'location' => 'sometimes|string',
        ]);

        $item->update($validated);
        return response()->json(['success' => true, 'data' => $item]);
    }

    public function destroyInventory($id): JsonResponse
    {
        $item = Inventory::findOrFail($id);
        $item->delete();
        return response()->json(['success' => true]);
    }

    // ==========================================
    // History API
    // ==========================================
    public function getHistory(): JsonResponse
    {
        return response()->json(History::orderBy('date', 'desc')->get());
    }

    public function destroyHistory($id): JsonResponse
    {
        $item = History::findOrFail($id);
        $item->delete();
        return response()->json(['success' => true]);
    }
}

