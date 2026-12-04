<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaFileRequest;
use App\Models\MediaFile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaFileController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $request->user()->mediaFiles()->latest('id')->get(),
        );
    }

    public function store(StoreMediaFileRequest $request): JsonResponse
    {
        $file = $request->file('file');
        $type = $request->validated('type');
        $dimensions = $type === 'image' ? getimagesize($file->getRealPath()) : false;

        $mediaFile = $request->user()->mediaFiles()->create([
            'type' => $type,
            'name' => Str::limit($file->getClientOriginalName(), 255, ''),
            'path' => $file->store('files', 'public'),
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'width' => $dimensions[0] ?? null,
            'height' => $dimensions[1] ?? null,
        ]);

        return response()->json($mediaFile, 201);
    }

    public function destroy(Request $request, int $mediaFile): Response
    {
        /** @var MediaFile $mediaFile */
        $mediaFile = $request->user()->mediaFiles()->findOrFail($mediaFile);

        Storage::disk('public')->delete($mediaFile->path);
        $mediaFile->delete();

        return response()->noContent();
    }
}
