<?php

namespace Tests\Feature;

use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LeaveApprovalTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_approve_and_balance_is_deducted_once(): void
    {
        [$admin, $leaveRequest, $balance] = $this->approvalScenario();
        Sanctum::actingAs($admin);

        $this->patchJson("/api/leave-requests/{$leaveRequest->id}/approve")
            ->assertOk()->assertJsonPath('data.status', 'approved');

        $this->assertSame(8, $balance->refresh()->remaining_days);
        $this->assertSame('approved', $leaveRequest->refresh()->status);
    }

    public function test_duplicate_approval_is_rejected_without_another_deduction(): void
    {
        [$admin, $leaveRequest, $balance] = $this->approvalScenario();
        Sanctum::actingAs($admin);

        $this->patchJson("/api/leave-requests/{$leaveRequest->id}/approve")->assertOk();
        $this->patchJson("/api/leave-requests/{$leaveRequest->id}/approve")
            ->assertUnprocessable()->assertJsonValidationErrors('status');

        $this->assertSame(8, $balance->refresh()->remaining_days);
    }

    private function approvalScenario(): array
    {
        $admin = User::factory()->admin()->create();
        $employee = User::factory()->create();
        $leaveType = LeaveType::factory()->create();
        $startDate = now()->startOfYear()->addDays(20);
        $balance = LeaveBalance::factory()->create([
            'user_id' => $employee->id,
            'leave_type_id' => $leaveType->id,
            'year' => $startDate->year,
            'remaining_days' => 10,
        ]);
        $leaveRequest = LeaveRequest::factory()->create([
            'user_id' => $employee->id,
            'leave_type_id' => $leaveType->id,
            'start_date' => $startDate,
            'end_date' => $startDate->copy()->addDay(),
            'status' => 'pending',
        ]);

        return [$admin, $leaveRequest, $balance];
    }
}
