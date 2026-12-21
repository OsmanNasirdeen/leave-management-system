<?php

namespace App\Http\Controllers;

use App\Http\Requests\LeaveRequestDataRequest;
use App\Http\Requests\LeaveRequestIndexRequest;
use App\Http\Resources\LeaveRequestResource;
use App\Models\LeaveRequest;
use App\Services\LeaveRequestService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class LeaveRequestController extends Controller
{
    public function __construct(private readonly LeaveRequestService $service) {}

    public function index(LeaveRequestIndexRequest $request): AnonymousResourceCollection
    {
        $user = $request->user();
        $query = LeaveRequest::query()->with(['user', 'leaveType'])->latest();

        if (! $user->isAdmin()) {
            $query->where('user_id', $user->id);
        } elseif ($request->filled('employee_id')) {
            $query->where('user_id', $request->integer('employee_id'));
        }

        $query->when($request->filled('leave_type_id'), fn ($q) => $q->where('leave_type_id', $request->integer('leave_type_id')))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->input('status')));

        return LeaveRequestResource::collection(
            $query->paginate($request->integer('per_page', 15))->withQueryString()
        );
    }

    public function store(LeaveRequestDataRequest $request): JsonResponse
    {
        $leaveRequest = $this->service->create($request->user(), $request->validated());

        return (new LeaveRequestResource($leaveRequest->load(['user', 'leaveType'])))
            ->additional(['message' => 'Leave request submitted.'])
            ->response()->setStatusCode(201);
    }

    public function show(LeaveRequest $leaveRequest): LeaveRequestResource
    {
        Gate::authorize('view', $leaveRequest);

        return new LeaveRequestResource($leaveRequest->load(['user', 'leaveType']));
    }

    public function update(LeaveRequestDataRequest $request, LeaveRequest $leaveRequest): LeaveRequestResource
    {
        Gate::authorize('update', $leaveRequest);
        $leaveRequest = $this->service->update($leaveRequest, $request->validated());

        return (new LeaveRequestResource($leaveRequest->load(['user', 'leaveType'])))
            ->additional(['message' => 'Leave request updated.']);
    }

    public function cancel(LeaveRequest $leaveRequest): LeaveRequestResource
    {
        Gate::authorize('cancel', $leaveRequest);
        $leaveRequest = $this->service->cancel($leaveRequest);

        return (new LeaveRequestResource($leaveRequest->load(['user', 'leaveType'])))
            ->additional(['message' => 'Leave request cancelled.']);
    }

    public function approve(LeaveRequest $leaveRequest): LeaveRequestResource
    {
        Gate::authorize('approve', $leaveRequest);
        $leaveRequest = $this->service->approve($leaveRequest);

        return (new LeaveRequestResource($leaveRequest->load(['user', 'leaveType'])))
            ->additional(['message' => 'Leave request approved.']);
    }

    public function reject(LeaveRequest $leaveRequest): LeaveRequestResource
    {
        Gate::authorize('reject', $leaveRequest);
        $leaveRequest = $this->service->reject($leaveRequest);

        return (new LeaveRequestResource($leaveRequest->load(['user', 'leaveType'])))
            ->additional(['message' => 'Leave request rejected.']);
    }
}
