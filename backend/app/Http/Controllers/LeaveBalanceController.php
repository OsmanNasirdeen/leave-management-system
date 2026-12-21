<?php

namespace App\Http\Controllers;

use App\Http\Resources\LeaveBalanceResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class LeaveBalanceController extends Controller
{
    public function __invoke(Request $request): AnonymousResourceCollection
    {
        $balances = $request->user()->leaveBalances()
            ->with('leaveType')
            ->orderByDesc('year')
            ->orderBy('leave_type_id')
            ->get();

        return LeaveBalanceResource::collection($balances);
    }
}
