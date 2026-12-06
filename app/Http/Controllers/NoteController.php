<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreNoteRequest;
use App\Http\Requests\UpdateNoteRequest;
use App\Http\Resources\NoteResource;
use App\Models\Note;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class NoteController extends Controller
{
    private const PER_PAGE = 12;

    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));

        $notes = $request->user()->notes()
            ->when($search !== '', fn (Builder $query) => $query->where(
                fn (Builder $query) => $query
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('content', 'like', "%{$search}%"),
            ))
            ->latest('id')
            ->paginate(self::PER_PAGE);

        return NoteResource::collection($notes);
    }

    public function store(StoreNoteRequest $request): JsonResource
    {
        $note = $request->user()->notes()->create($request->validated());

        return NoteResource::make($note);
    }

    public function show(Note $note): JsonResource
    {
        Gate::authorize('view', $note);

        return NoteResource::make($note);
    }

    public function update(UpdateNoteRequest $request, Note $note): JsonResource
    {
        Gate::authorize('update', $note);

        $note->update($request->validated());

        return NoteResource::make($note);
    }

    public function destroy(Note $note): Response
    {
        Gate::authorize('delete', $note);

        $note->delete();

        return response()->noContent();
    }
}
