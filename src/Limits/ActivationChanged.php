<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Queue\SerializesModels;

/**
 * A workspace or an entity went into use, or out of it. Sent after the
 * change is committed, once for each. A listener that fails is reported, and
 * undoes nothing. The listeners after it miss this event, as always in
 * Laravel, but not those of other items: queue a listener that can fail.
 *
 * Two changes shortly after each other can be heard in the other order, and a
 * server that stops can lose one. So do what isActive() says of the model as
 * the database has it by then, and ask isActive() where the entity is used.
 *
 * @api
 */
final class ActivationChanged
{
    use SerializesModels;

    /** @param  string|null  $reason  why it is inactive (InactiveReason), null when it is active */
    public function __construct(
        public readonly Model $model,
        public readonly bool $active,
        public readonly ?string $reason,
    ) {}
}
