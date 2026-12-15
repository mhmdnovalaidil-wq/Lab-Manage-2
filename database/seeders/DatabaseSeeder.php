<?php

namespace Database\Seeders;

use App\Models\Computer;
use App\Models\Damage;
use App\Models\History;
use App\Models\Inventory;
use App\Models\Jadwal;
use App\Models\Peminjaman;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Users (Admin, Guru, Siswa)
        User::updateOrCreate(
            ['email' => 'admin@labmanage.local'],
            ['name' => 'Administrator Lab', 'password' => Hash::make('admintet')]
        );
        User::updateOrCreate(
            ['email' => 'guru@labmanage.local'],
            ['name' => 'Guru Pengajar', 'password' => Hash::make('guru123')]
        );
        User::updateOrCreate(
            ['email' => 'siswa@labmanage.local'],
            ['name' => 'Siswa Praktik', 'password' => Hash::make('siswa123')]
        );

        // 2. Seed Computers (50 Unit PC)
        if (Computer::count() === 0) {
            $legacyComputers = [
                ['name' => 'PC-01', 'spec' => 'Core i5 • 8GB RAM • SSD 256GB', 'condition' => 'Baik', 'status' => 'Tersedia'],
                ['name' => 'PC-02', 'spec' => 'Core i5 • 8GB RAM • SSD 256GB', 'condition' => 'Baik', 'status' => 'Digunakan'],
                ['name' => 'PC-03', 'spec' => 'Core i3 • 4GB RAM • SSD 128GB', 'condition' => 'Perlu Perawatan', 'status' => 'Tersedia'],
                ['name' => 'PC-04', 'spec' => 'Core i5 • 8GB RAM • SSD 256GB', 'condition' => 'Rusak', 'status' => 'Rusak'],
                ['name' => 'PC-05', 'spec' => 'Core i5 • 8GB RAM • SSD 512GB', 'condition' => 'Baik', 'status' => 'Tersedia'],
            ];

            foreach ($legacyComputers as $pc) {
                Computer::create($pc);
            }

            for ($i = 6; $i <= 50; $i++) {
                $status = $i <= 37 ? 'Tersedia' : ($i <= 46 ? 'Digunakan' : 'Rusak');
                Computer::create([
                    'name' => sprintf('PC-%02d', $i),
                    'spec' => 'Core i5 • 8GB RAM • SSD 256GB',
                    'condition' => $status === 'Rusak' ? 'Rusak' : 'Baik',
                    'status' => $status,
                ]);
            }
        }

        // 3. Seed Jadwals
        if (Jadwal::count() === 0) {
            $today = date('Y-m-d');
            Jadwal::create([
                'date' => $today,
                'time' => '08:00 - 10:00',
                'className' => 'X PPLG 1',
                'subject' => 'Pemrograman Dasar',
                'teacher' => 'Budi Santoso, S.Kom.',
                'isBorrow' => false,
            ]);
            Jadwal::create([
                'date' => $today,
                'time' => '10:30 - 12:30',
                'className' => 'XI PPLG 2',
                'subject' => 'Basis Data',
                'teacher' => 'Siti Rahma, S.Kom.',
                'isBorrow' => false,
            ]);
            Jadwal::create([
                'date' => '2026-10-17',
                'time' => '08:00 - 10:00',
                'className' => 'X TKJ 1',
                'subject' => 'Jaringan Komputer',
                'teacher' => 'Andi Wijaya, S.Kom.',
                'isBorrow' => false,
            ]);
            Jadwal::create([
                'date' => '2026-10-17',
                'time' => '10:30 - 12:30',
                'className' => 'XI TKJ 2',
                'subject' => 'Administrasi Sistem Jaringan',
                'teacher' => 'Wahyu Pratama, S.Kom.',
                'isBorrow' => false,
            ]);
        }

        // 4. Seed Peminjamans
        if (Peminjaman::count() === 0) {
            $today = date('Y-m-d');
            $b1 = Peminjaman::create([
                'applicant' => 'Budi Santoso',
                'className' => 'XI PPLG 1',
                'date' => $today,
                'time' => '13:00 - 15:00',
                'pcs' => 24,
                'purpose' => 'Praktik basis data',
                'status' => 'Disetujui',
            ]);
            // If approved, insert corresponding schedule & history
            Jadwal::create([
                'date' => $b1->date,
                'time' => $b1->time,
                'className' => $b1->className,
                'subject' => $b1->purpose,
                'teacher' => "{$b1->applicant} (Peminjam)",
                'borrowId' => $b1->id,
                'isBorrow' => true,
            ]);
            History::create([
                'date' => $b1->date,
                'className' => $b1->className,
                'person' => $b1->applicant,
                'purpose' => $b1->purpose,
                'pcs' => $b1->pcs,
                'borrowId' => $b1->id,
            ]);

            Peminjaman::create([
                'applicant' => 'Siti Rahma',
                'className' => 'X PPLG 2',
                'date' => '2026-10-17',
                'time' => '08:00 - 10:00',
                'pcs' => 20,
                'purpose' => 'Praktik HTML & CSS',
                'status' => 'Menunggu',
            ]);
        }

        // 5. Seed Damages
        if (Damage::count() === 0) {
            Damage::create([
                'computer' => 'PC-04',
                'type' => 'Monitor',
                'desc' => 'Layar tidak menyala',
                'date' => '2026-09-20',
                'status' => 'Diproses',
            ]);
        }

        // 6. Seed Inventory
        if (Inventory::count() === 0) {
            Inventory::create(['name' => 'Keyboard', 'category' => 'Periferal', 'qty' => 25, 'condition' => 'Baik', 'location' => 'Lab Komputer 1']);
            Inventory::create(['name' => 'Mouse', 'category' => 'Periferal', 'qty' => 25, 'condition' => 'Baik', 'location' => 'Lab Komputer 1']);
            Inventory::create(['name' => 'Proyektor', 'category' => 'Elektronik', 'qty' => 2, 'condition' => 'Baik', 'location' => 'Ruang Lab']);
            Inventory::create(['name' => 'Printer', 'category' => 'Elektronik', 'qty' => 1, 'condition' => 'Baik', 'location' => 'Ruang Admin']);
        }

        // 7. Seed History
        if (History::count() <= 1) {
            History::create(['date' => '2026-09-19', 'className' => 'XI PPLG 2', 'person' => 'Siti Rahma', 'purpose' => 'Praktik Basis Data', 'pcs' => 24]);
            History::create(['date' => '2026-09-18', 'className' => 'X PPLG 1', 'person' => 'Budi Santoso', 'purpose' => 'Pemrograman Dasar', 'pcs' => 20]);
        }
    }
}
