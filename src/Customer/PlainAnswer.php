<?php

declare(strict_types=1);

namespace Sunrice\Saas\Customer;

use Laravel\Mcp\Response;
use Laravel\Mcp\ResponseFactory;
use Sunrice\Saas\CustomerTool;

/**
 * What a tool answers, as the data that is sent. An answer can have values in
 * it that only ask or write something when they are encoded, and that would be
 * after the transaction of the tool.
 *
 * @internal
 */
final class PlainAnswer extends ResponseFactory
{
    /** @param  array<string, mixed>  $sent */
    private function __construct(ResponseFactory $answer, private readonly array $sent)
    {
        parent::__construct($answer->responses()->all());
    }

    public static function of(Response|ResponseFactory $answer, CustomerTool $tool): self
    {
        $answer = $answer instanceof Response ? Response::make($answer) : $answer;
        // As Laravel\Mcp\Server\ToolInvoker puts it together.
        $sent = $answer->mergeStructuredContent($answer->mergeMeta([
            'content' => $answer->responses()->map(fn (Response $part): array => $part->content()->toTool($tool))->values()->all(),
            'isError' => self::hasError($answer),
        ]));
        /** @var array<string, mixed> $plain */
        $plain = (array) json_decode(json_encode($sent, JSON_THROW_ON_ERROR), flags: JSON_THROW_ON_ERROR);

        return new self($answer, $plain);
    }

    public function isError(): bool
    {
        return self::hasError($this);
    }

    public function mergeStructuredContent(array $baseArray): array
    {
        return $this->sent;
    }

    private static function hasError(ResponseFactory $answer): bool
    {
        return $answer->responses()->contains(fn (Response $part): bool => $part->isError());
    }
}
