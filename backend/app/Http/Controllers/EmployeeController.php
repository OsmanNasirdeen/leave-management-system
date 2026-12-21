<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class EmployeeController extends Controller
{
    public function __invoke(Request $request): AnonymousResourceCollection
    {
        $employees = User::query()
            ->where('role', 'employee')
            ->orderBy('name')
            ->paginate(min((int) $request->input('per_page', 15), 100));

        return UserResource::collection($employees);
    }
}
