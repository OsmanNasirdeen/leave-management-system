<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LeaveBalanceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'year' => $this->year,
            'remaining_days' => $this->remaining_days,
            'leave_type' => new LeaveTypeResource($this->whenLoaded('leaveType')),
        ];
    }
}
