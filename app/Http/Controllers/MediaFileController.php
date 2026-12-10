<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaFileRequest;
use App\Models\MediaFile;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaFileController extends Controller
{
    private const PER_PAGE = 12;

    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));
        // Treat % and _ as normal characters, not as LIKE wildcards.
        $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';

        $files = $request->user()->mediaFiles()
            ->when($search !== '', fn (Builder $query) => $query->whereRaw("name like ? escape '!'", [$pattern]))
            ->latest('id')
            ->paginate(self::PER_PAGE);

        return JsonResource::collection($files);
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
