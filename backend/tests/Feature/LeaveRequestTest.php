<?php

namespace Tests\Feature;

use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LeaveRequestTest extends TestCase
{
    use RefreshDatabase;

    private User $employee;

    private LeaveType $leaveType;

    protected function setUp(): void
    {
        parent::setUp();
        $this->employee = User::factory()->create();
        $this->leaveType = LeaveType::factory()->create(['annual_days' => 20]);
        LeaveBalance::factory()->create([
            'user_id' => $this->employee->id,
            'leave_type_id' => $this->leaveType->id,
            'year' => now()->year,
            'remaining_days' => 20,
        ]);
        Sanctum::actingAs($this->employee);
    }

    public function test_employee_can_submit_a_leave_request(): void
    {
        $this->postJson('/api/leave-requests', $this->validPayload())
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('leave_requests', [
            'user_id' => $this->employee->id,
            'status' => 'pending',
        ]);
    }

    public function test_end_date_cannot_be_before_start_date(): void
    {
        $payload = $this->validPayload();
        $payload['end_date'] = now()->startOfYear()->addDays(9)->toDateString();
        $payload['start_date'] = now()->startOfYear()->addDays(10)->toDateString();

        $this->postJson('/api/leave-requests', $payload)->assertUnprocessable()->assertJsonValidationErrors('end_date');
    }

    public function test_employee_cannot_request_more_than_available_balance(): void
    {
        LeaveBalance::query()->update(['remaining_days' => 1]);

        $this->postJson('/api/leave-requests', $this->validPayload())
            ->assertUnprocessable()->assertJsonValidationErrors('leave_balance');
    }

    public function test_pending_or_approved_requests_cannot_overlap(): void
    {
        LeaveRequest::factory()->create($this->validPayload() + [
            'user_id' => $this->employee->id,
            'status' => 'pending',
        ]);

        $this->postJson('/api/leave-requests', $this->validPayload())
            ->assertUnprocessable()->assertJsonValidationErrors('dates');
    }

    public function test_employee_cannot_access_another_employees_request(): void
    {
        $otherRequest = LeaveRequest::factory()->create([
            'user_id' => User::factory(),
            'leave_type_id' => $this->leaveType->id,
        ]);

        $this->getJson("/api/leave-requests/{$otherRequest->id}")->assertForbidden();
    }

    public function test_employee_cannot_approve_a_request(): void
    {
        $leaveRequest = LeaveRequest::factory()->create([
            'user_id' => $this->employee->id,
            'leave_type_id' => $this->leaveType->id,
        ]);

        $this->patchJson("/api/leave-requests/{$leaveRequest->id}/approve")->assertForbidden();
    }

    private function validPayload(): array
    {
        return [
            'leave_type_id' => $this->leaveType->id,
            'start_date' => now()->startOfYear()->addDays(10)->toDateString(),
            'end_date' => now()->startOfYear()->addDays(11)->toDateString(),
            'reason' => 'Family event',
        ];
    }
}
