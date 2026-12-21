<?php

namespace Database\Seeders;

use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->admin()->create([
            'name' => 'Demo Administrator',
            'email' => 'admin@example.com',
            'password' => 'password',
        ]);

        $employees = collect(range(1, 5))->map(fn (int $number) => User::factory()->create([
            'name' => "Demo Employee {$number}",
            'email' => "employee{$number}@example.com",
            'password' => 'password',
        ]));

        $leaveTypes = collect([
            ['name' => 'Annual Leave', 'annual_days' => 20],
            ['name' => 'Sick Leave', 'annual_days' => 10],
            ['name' => 'Casual Leave', 'annual_days' => 5],
        ])->map(fn (array $attributes) => LeaveType::create($attributes));

        $year = now()->year;
        foreach ($employees as $employee) {
            foreach ($leaveTypes as $leaveType) {
                LeaveBalance::create([
                    'user_id' => $employee->id,
                    'leave_type_id' => $leaveType->id,
                    'year' => $year,
                    'remaining_days' => $leaveType->annual_days,
                ]);
            }
        }

        $annual = $leaveTypes->firstWhere('name', 'Annual Leave');
        LeaveRequest::create([
            'user_id' => $employees[0]->id,
            'leave_type_id' => $annual->id,
            'start_date' => "{$year}-01-10",
            'end_date' => "{$year}-01-11",
            'reason' => 'Family event',
            'status' => 'approved',
        ]);
        LeaveBalance::where('user_id', $employees[0]->id)
            ->where('leave_type_id', $annual->id)
            ->where('year', $year)
            ->decrement('remaining_days', 2);

        LeaveRequest::create([
            'user_id' => $employees[1]->id,
            'leave_type_id' => $leaveTypes->firstWhere('name', 'Sick Leave')->id,
            'start_date' => "{$year}-02-10",
            'end_date' => "{$year}-02-11",
            'reason' => 'Medical recovery',
            'status' => 'pending',
        ]);

        LeaveRequest::create([
            'user_id' => $employees[2]->id,
            'leave_type_id' => $leaveTypes->firstWhere('name', 'Casual Leave')->id,
            'start_date' => "{$year}-03-10",
            'end_date' => "{$year}-03-10",
            'reason' => 'Personal appointment',
            'status' => 'rejected',
        ]);
    }
}
