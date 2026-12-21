<?php

namespace App\Policies;

use App\Models\LeaveRequest;
use App\Models\User;

class LeaveRequestPolicy
{
    public function view(User $user, LeaveRequest $leaveRequest): bool
    {
        return $user->isAdmin() || $leaveRequest->user_id === $user->id;
    }

    public function update(User $user, LeaveRequest $leaveRequest): bool
    {
        return ! $user->isAdmin() && $leaveRequest->user_id === $user->id;
    }

    public function cancel(User $user, LeaveRequest $leaveRequest): bool
    {
        return ! $user->isAdmin() && $leaveRequest->user_id === $user->id;
    }

    public function approve(User $user, LeaveRequest $leaveRequest): bool
    {
        return $user->isAdmin();
    }

    public function reject(User $user, LeaveRequest $leaveRequest): bool
    {
        return $user->isAdmin();
    }
}
