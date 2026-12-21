<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class LeaveRequestDataRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'employee';
    }

    public function rules(): array
    {
        return [
            'leave_type_id' => ['required', 'integer', 'exists:leave_types,id'],
            'start_date' => ['required', 'date_format:Y-m-d'],
            'end_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:start_date'],
            'reason' => ['required', 'string', 'max:2000'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator) {
            if ($this->dateIsValid('start_date') && $this->dateIsValid('end_date')
                && substr($this->string('start_date')->toString(), 0, 4) !== substr($this->string('end_date')->toString(), 0, 4)) {
                $validator->errors()->add('end_date', 'A leave request must be within one calendar year.');
            }
        }];
    }

    private function dateIsValid(string $field): bool
    {
        $value = $this->input($field);
        $date = is_string($value) ? \DateTimeImmutable::createFromFormat('!Y-m-d', $value) : false;

        return $date !== false && $date->format('Y-m-d') === $value;
    }
}
