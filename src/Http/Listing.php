<?php

declare(strict_types=1);

namespace Sunrice\Saas\Http;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

/**
 * One page of a list, as the React pages take it.
 *
 * @internal
 */
final class Listing
{
    private const ROWS = 25;

    /**
     * @template TModel of Model
     *
     * @param  Builder<covariant TModel>  $query
     * @param  callable(Collection<int, covariant TModel>): array<mixed>  $rows
     * @param  Builder<covariant TModel>|null  $first  those that come before the others, in an order of their own: one order for both would sort the whole table
     * @return array{rows: array<mixed>, from: int|null, to: int|null, total: int, page: int, pages: int, previous: string|null, next: string|null}
     */
    public static function of(Builder $query, callable $rows, string $name = 'page', ?Builder $first = null): array
    {
        $page = ($first === null ? $query->paginate(self::ROWS, pageName: $name) : self::after($first, $query, $name))->withQueryString();

        return [
            'from' => $page->firstItem(), 'to' => $page->lastItem(),
            'rows' => $rows($page->getCollection()), 'total' => $page->total(), 'page' => $page->currentPage(), 'pages' => $page->lastPage(),
            'previous' => $page->previousPageUrl(), 'next' => $page->nextPageUrl(),
        ];
    }

    /**
     * @template TModel of Model
     *
     * @param  Builder<covariant TModel>  $first
     * @param  Builder<covariant TModel>  $query
     * @return LengthAwarePaginator<int, covariant TModel>
     */
    private static function after(Builder $first, Builder $query, string $name): LengthAwarePaginator
    {
        $before = $first->toBase()->getCountForPagination();
        $total = $before + $query->toBase()->getCountForPagination();
        $page = LengthAwarePaginator::resolveCurrentPage($name);
        $from = (min($page, $total + 1) - 1) * self::ROWS;
        $rows = $first->offset($from)->limit(self::ROWS)->get();
        if ($rows->count() < self::ROWS) {
            $rows = $rows->concat($query->offset(max(0, $from - $before))->limit(self::ROWS - $rows->count())->get());
        }

        return new LengthAwarePaginator($rows, $total, self::ROWS, $page, ['path' => LengthAwarePaginator::resolveCurrentPath(), 'pageName' => $name]);
    }
}
