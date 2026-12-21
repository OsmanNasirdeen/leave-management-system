<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\LeaveBalance;
use App\Models\LeaveType;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = DB::transaction(function () use ($request) {
            $user = User::create($request->safe()->only(['name', 'email', 'password']) + ['role' => 'employee']);
            $year = now()->year;

            LeaveType::query()->each(function (LeaveType $leaveType) use ($user, $year) {
                LeaveBalance::create([
                    'user_id' => $user->id,
                    'leave_type_id' => $leaveType->id,
                    'year' => $year,
                    'remaining_days' => $leaveType->annual_days,
                ]);
            });

            return $user;
        });

        return response()->json([
            'message' => 'Registration successful.',
            'data' => new UserResource($user),
            'token' => $user->createToken('api', ['*'], now()->addDays(7))->plainTextToken,
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->input('email'))->first();

        if (! $user || ! Hash::check($request->input('password'), $user->password)) {
            return response()->json(['message' => 'The provided credentials are incorrect.'], 401);
        }

        return response()->json([
            'message' => 'Login successful.',
            'data' => new UserResource($user),
            'token' => $user->createToken($request->input('device_name', 'api'), ['*'], now()->addDays(7))->plainTextToken,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Logout successful.']);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }
}
