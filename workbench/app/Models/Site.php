<?php

declare(strict_types=1);

namespace Workbench\App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Sunrice\Saas\BelongsToWorkspace;

/** The entity of the tests. */
class Site extends Model
{
    use BelongsToWorkspace, SoftDeletes;

    protected $guarded = [];
}
