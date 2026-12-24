<?php

declare(strict_types=1);

namespace Sunrice\Saas\Support;

/** Whether Imagick is there decides what draws a picture, and both have to do the same. PrivateFiles finds this one first, by its namespace. */
function extension_loaded(string $name): bool
{
    return $name !== 'imagick' || (! ($GLOBALS['withoutImagick'] ?? false) && \extension_loaded($name));
}
