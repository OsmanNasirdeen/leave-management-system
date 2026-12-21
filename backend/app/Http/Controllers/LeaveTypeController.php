<?php

namespace App\Http\Controllers;

use App\Http\Requests\LeaveTypeRequest;
use App\Http\Resources\LeaveTypeResource;
use App\Models\LeaveBalance;
use App\Models\LeaveType;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class LeaveTypeController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return LeaveTypeResource::collection(LeaveType::query()->orderBy('name')->get());
    }

    public function store(LeaveTypeRequest $request): JsonResponse
    {
        $leaveType = DB::transaction(function () use ($request) {
            $leaveType = LeaveType::create($request->validated());
            $year = now()->year;

            User::query()->where('role', 'employee')->each(function (User $user) use ($leaveType, $year) {
                LeaveBalance::create([
                    'user_id' => $user->id,
                    'leave_type_id' => $leaveType->id,
                    'year' => $year,
                    'remaining_days' => $leaveType->annual_days,
                ]);
            });

            return $leaveType;
        });

        return (new LeaveTypeResource($leaveType))
            ->additional(['message' => 'Leave type created.'])
            ->response()->setStatusCode(201);
    }

    public function show(LeaveType $leaveType): LeaveTypeResource
    {
        return new LeaveTypeResource($leaveType);
    }

    public function update(LeaveTypeRequest $request, LeaveType $leaveType): LeaveTypeResource
    {
        $leaveType->update($request->validated());

        return (new LeaveTypeResource($leaveType->refresh()))->additional(['message' => 'Leave type updated.']);
    }

    public function destroy(LeaveType $leaveType): JsonResponse
    {
        if ($leaveType->leaveRequests()->exists()) {
            return response()->json(['message' => 'A leave type referenced by leave requests cannot be deleted.'], 409);
        }

        DB::transaction(function () use ($leaveType) {
            $leaveType->leaveBalances()->delete();
            $leaveType->delete();
        });

        return response()->json(['message' => 'Leave type deleted.']);
    }
}
