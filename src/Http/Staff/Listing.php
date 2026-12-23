<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http\Staff;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

/**
 * One page of a list, as the React pages take it.
 *
 * @internal
 */
final class Listing
{
    /**
     * @template TModel of Model
     *
     * @param  Builder<covariant TModel>  $query
     * @param  callable(Collection<int, covariant TModel>): array<mixed>  $rows
     * @return array{rows: array<mixed>, total: int, page: int, pages: int, previous: string|null, next: string|null}
     */
    public static function of(Builder $query, callable $rows, string $name = 'page'): array
    {
        $page = $query->paginate(25, pageName: $name)->withQueryString();

        return [
            'rows' => $rows($page->getCollection()), 'total' => $page->total(), 'page' => $page->currentPage(), 'pages' => $page->lastPage(),
            'previous' => $page->previousPageUrl(), 'next' => $page->nextPageUrl(),
        ];
    }
}
