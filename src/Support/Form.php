<?php

declare(strict_types=1);

namespace Sunrice\Saas\Support;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Validator;

/**
 * Checks what somebody filled in, and says what is wrong in their language.
 *
 * @internal
 */
final class Form
{
    /** What somebody can get wrong in our forms. The rest only a program sends. */
    private const LINES = ['required', 'email', 'integer', 'min.numeric', 'max.numeric', 'max.string', 'date_format', 'after_or_equal', 'before'];

    /**
     * @param  array<mixed>  $input
     * @param  array<string, mixed>  $rules
     * @param  array<string, string>  $messages  instead of ours
     * @param  array<string, string>  $names
     * @return array<mixed>
     */
    public static function validate(array $input, array $rules, array $messages = [], array $names = []): array
    {
        return Validator::validate($input, $rules, [...self::messages(), ...$messages], $names);
    }

    /**
     * Laravel says these in English only, unless the app has them in its own `lang` folder. Then they stay as the app says them.
     *
     * @return array<string, mixed>
     */
    public static function messages(): array
    {
        /** @var array<string, mixed> */
        return Arr::undot(array_map(fn (string $rule): string => __((string) __("validation.{$rule}")), array_combine(self::LINES, self::LINES)));
    }
}
