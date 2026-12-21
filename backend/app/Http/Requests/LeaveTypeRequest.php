<?php

namespace App\Http\Requests;

use App\Models\LeaveType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LeaveTypeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    public function rules(): array
    {
        $leaveType = $this->route('leaveType');

        return [
            'name' => ['required', 'string', 'max:100', Rule::unique(LeaveType::class)->ignore($leaveType)],
            'annual_days' => ['required', 'integer', 'min:1', 'max:366'],
        ];
    }
}
