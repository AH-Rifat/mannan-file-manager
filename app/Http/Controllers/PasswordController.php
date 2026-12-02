<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdatePasswordRequest;
use Illuminate\Http\Response;

class PasswordController extends Controller
{
    public function update(UpdatePasswordRequest $request): Response
    {
        $request->user()->update([
            'password' => $request->validated('password'),
        ]);

        return response()->noContent();
    }
}
