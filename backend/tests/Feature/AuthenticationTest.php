<?php

namespace Tests\Feature;

use App\Models\LeaveType;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_employee_can_register_login_view_profile_and_logout(): void
    {
        LeaveType::factory()->create(['annual_days' => 20]);

        $registration = $this->postJson('/api/register', [
            'name' => 'New Employee',
            'email' => 'new@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertCreated()
            ->assertJsonPath('data.role', 'employee')
            ->assertJsonStructure(['token', 'data' => ['id', 'name', 'email', 'role']]);

        $token = $registration->json('token');
        $this->withToken($token)->getJson('/api/me')->assertOk()->assertJsonPath('data.email', 'new@example.com');
        $this->withToken($token)->postJson('/api/logout')->assertOk();

        $this->postJson('/api/login', [
            'email' => 'new@example.com',
            'password' => 'password',
        ])->assertOk()->assertJsonStructure(['token']);
    }
}
