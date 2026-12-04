<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdatePhotoRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->update($request->validated());

        return response()->json($user->fresh());
    }

    public function updatePhoto(UpdatePhotoRequest $request): JsonResponse
    {
        $user = $request->user();
        $previousPhoto = $user->image;

        $user->update([
            'image' => $request->file('image')->store('avatars', 'public'),
        ]);

        $this->deletePhotoFile($previousPhoto);

        return response()->json($user->fresh());
    }

    public function destroyPhoto(Request $request): JsonResponse
    {
        $user = $request->user();
        $previousPhoto = $user->image;

        $user->update(['image' => null]);

        $this->deletePhotoFile($previousPhoto);

        return response()->json($user->fresh());
    }

    public function destroy(Request $request): Response
    {
        $request->validate([
            'password' => ['required', 'string', 'current_password:web'],
        ]);

        /** @var User $user */
        $user = $request->user();

        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        $this->deletePhotoFile($user->image);
        Storage::disk('public')->delete($user->mediaFiles()->pluck('path')->all());
        $user->delete();

        return response()->noContent();
    }

    private function deletePhotoFile(?string $path): void
    {
        if ($path !== null) {
            Storage::disk('public')->delete($path);
        }
    }
}
