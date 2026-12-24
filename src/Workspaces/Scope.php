<?php

declare(strict_types=1);

namespace Sunrice\Saas\Workspaces;

use Closure;
use Generator;
use Illuminate\Contracts\Database\Query\Builder;
use Illuminate\Support\LazyCollection;
use InvalidArgumentException;
use LogicException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * The one workspace, and perhaps the chosen things in it, that a piece of code
 * is held to: Saas::only(). It is asked where roles are read and never gives a
 * right, so it can only narrow.
 *
 * All that are on count. Each takes only itself away when it ends, so nothing
 * another one refuses is ever let in by it.
 *
 * @internal
 */
final class Scope
{
    /** @var array<int, self> */
    private static array $on = [];

    /** @param  array<string, non-empty-list<string>>|null  $things  ids by entity type, null for the whole workspace */
    private function __construct(private readonly int $workspace, private readonly ?array $things) {}

    /**
     * @template TResult
     *
     * @param  array<mixed>|null  $things
     * @param  Closure(): TResult  $do
     * @return TResult
     */
    public static function during(Workspace|int $workspace, ?array $things, Closure $do): mixed
    {
        $id = $workspace instanceof Workspace ? $workspace->getKey() : $workspace;
        $scope = new self(is_int($id) ? $id : 0, $things === null ? null : self::chosenFrom($things));
        self::$on[spl_object_id($scope)] = $scope;
        try {
            $result = $do();
        } finally {
            unset(self::$on[spl_object_id($scope)]);
        }
        if ($result instanceof Generator || $result instanceof LazyCollection || $result instanceof StreamedResponse || $result instanceof Closure) {
            throw new LogicException('Saas::only() ends when its closure returns, and '.$result::class.' does its work after that. Finish it inside the closure.');
        }

        return $result;
    }

    public static function isOn(): bool
    {
        return self::$on !== [];
    }

    /** Whether nothing was chosen, so what isn't an entity is there too: the people, and the workspace itself to change. */
    public static function isWhole(): bool
    {
        return array_all(self::$on, fn (self $scope): bool => $scope->things === null);
    }

    /** Whether this can be reached in it, as far as the workspace goes. */
    public static function holds(mixed $workspace): bool
    {
        return array_all(self::$on, fn (self $scope): bool => is_scalar($workspace) && (string) $workspace === (string) $scope->workspace);
    }

    /** Whether this type is there, and can be used so. What takes a place wasn't chosen: a new one, a copy, one from the trash. */
    public static function allows(string $type, EntityAbility $ability): bool
    {
        return array_all(self::$on, fn (self $scope): bool => $scope->things === null || (isset($scope->things[$type]) && $ability !== EntityAbility::Create));
    }

    /** Whether this one is among the chosen, wherever it is. */
    public static function has(string $type, mixed $id): bool
    {
        return array_all(self::$on, fn (self $scope): bool => $scope->things === null || (is_scalar($id) && in_array((string) $id, $scope->things[$type] ?? [], true)));
    }

    /** holds(), on a query. */
    public static function narrowToWorkspace(Builder $query, string $column): void
    {
        foreach (self::$on as $scope) {
            $query->where($column, $scope->workspace);
        }
    }

    /** has(), on a query. */
    public static function narrowToThings(Builder $query, string $type, string $column): void
    {
        foreach (self::$on as $scope) {
            $scope->things === null || $query->whereIn($column, $scope->things[$type] ?? []);
        }
    }

    /** For what is remembered: the same for the same scopes only. */
    public static function key(): string
    {
        return serialize(array_values(self::$on));
    }

    /**
     * Nothing chosen could be read as everything, so that is an error. The ids
     * are kept as text: MySQL finds every id that begins with a letter equal
     * to the number 0.
     *
     * @param  array<mixed>  $things
     * @return non-empty-array<string, non-empty-list<string>>
     */
    private static function chosenFrom(array $things): array
    {
        $chosen = [];
        foreach ($things as $type => $ids) {
            if (! is_string($type) || ! is_array($ids) || $ids === []) {
                throw self::unclear();
            }
            foreach ($ids as $id) {
                $chosen[$type][] = is_int($id) || (is_string($id) && $id !== '') ? (string) $id : throw self::unclear();
            }
        }

        return $chosen === [] ? throw self::unclear() : $chosen;
    }

    private static function unclear(): InvalidArgumentException
    {
        return new InvalidArgumentException('Saas::only() takes the chosen things as [\'sites\' => [12, 15]], with at least one id for each type, or null for the whole workspace.');
    }
}
