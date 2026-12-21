<?php

namespace App\Services;

use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LeaveRequestService
{
    public function create(User $user, array $data): LeaveRequest
    {
        $this->validateAvailability($user, $data);

        return $user->leaveRequests()->create($data + ['status' => 'pending']);
    }

    public function update(LeaveRequest $leaveRequest, array $data): LeaveRequest
    {
        $this->ensurePending($leaveRequest);
        $this->validateAvailability($leaveRequest->user, $data, $leaveRequest->id);
        $leaveRequest->update($data);

        return $leaveRequest->refresh();
    }

    public function cancel(LeaveRequest $leaveRequest): LeaveRequest
    {
        $this->ensurePending($leaveRequest);
        $leaveRequest->update(['status' => 'cancelled']);

        return $leaveRequest->refresh();
    }

    public function approve(LeaveRequest $leaveRequest): LeaveRequest
    {
        return DB::transaction(function () use ($leaveRequest) {
            $lockedRequest = LeaveRequest::query()->lockForUpdate()->findOrFail($leaveRequest->id);
            $this->ensurePending($lockedRequest);

            $year = $lockedRequest->start_date->year;
            $balance = LeaveBalance::query()
                ->where('user_id', $lockedRequest->user_id)
                ->where('leave_type_id', $lockedRequest->leave_type_id)
                ->where('year', $year)
                ->lockForUpdate()
                ->first();

            if (! $balance || $balance->remaining_days < $lockedRequest->duration_days) {
                throw ValidationException::withMessages([
                    'leave_balance' => ['The employee no longer has enough leave balance for this request.'],
                ]);
            }

            $balance->decrement('remaining_days', $lockedRequest->duration_days);
            $lockedRequest->update(['status' => 'approved']);

            return $lockedRequest->refresh();
        }, 3);
    }

    public function reject(LeaveRequest $leaveRequest): LeaveRequest
    {
        $this->ensurePending($leaveRequest);
        $leaveRequest->update(['status' => 'rejected']);

        return $leaveRequest->refresh();
    }

    private function validateAvailability(User $user, array $data, ?int $ignoreRequestId = null): void
    {
        $startDate = CarbonImmutable::parse($data['start_date']);
        $endDate = CarbonImmutable::parse($data['end_date']);
        $durationDays = $startDate->diffInDays($endDate) + 1;

        $balance = LeaveBalance::query()
            ->where('user_id', $user->id)
            ->where('leave_type_id', $data['leave_type_id'])
            ->where('year', $startDate->year)
            ->first();

        if (! $balance || $durationDays > $balance->remaining_days) {
            throw ValidationException::withMessages([
                'leave_balance' => ['The requested duration exceeds the available leave balance.'],
            ]);
        }

        $overlapExists = LeaveRequest::query()
            ->where('user_id', $user->id)
            ->whereIn('status', ['pending', 'approved'])
            ->when($ignoreRequestId, fn ($query) => $query->whereKeyNot($ignoreRequestId))
            ->whereDate('start_date', '<=', $endDate->toDateString())
            ->whereDate('end_date', '>=', $startDate->toDateString())
            ->exists();

        if ($overlapExists) {
            throw ValidationException::withMessages([
                'dates' => ['The requested dates overlap an existing pending or approved leave request.'],
            ]);
        }
    }

    private function ensurePending(LeaveRequest $leaveRequest): void
    {
        if ($leaveRequest->status !== 'pending') {
            throw ValidationException::withMessages([
                'status' => ['Only pending leave requests can be changed.'],
            ]);
        }
    }
}
