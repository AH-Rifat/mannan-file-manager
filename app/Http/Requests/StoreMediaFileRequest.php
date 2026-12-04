<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMediaFileRequest extends FormRequest
{
    /**
     * Images are compressed by the browser before they are sent, so the image
     * limit is only a safety net. Videos are sent as they are (limit in KB).
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $fileRules = $this->input('type') === 'video'
            ? ['mimes:mp4,mov,webm', 'max:102400']
            : ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'];

        return [
            'type' => ['required', 'in:image,video'],
            'file' => ['required', 'file', ...$fileRules],
        ];
    }
}
