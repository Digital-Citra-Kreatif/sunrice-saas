<?php

declare(strict_types=1);

namespace Sunrice\Saas\Limits;

use Illuminate\Validation\ValidationException;

/**
 * The owner of the workspace has no room for it. A validation error, so
 * forms, HTTP and MCP tools show it as one.
 *
 * @api
 */
final class LimitReached extends ValidationException {}
