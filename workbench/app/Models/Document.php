<?php

declare(strict_types=1);

namespace Workbench\App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Sunrice\Saas\BelongsToWorkspace;

/** An entity with another kind of id and no trash. Only the tests that need one declare it. */
class Document extends Model
{
    use BelongsToWorkspace, HasUlids;

    protected $guarded = [];
}
