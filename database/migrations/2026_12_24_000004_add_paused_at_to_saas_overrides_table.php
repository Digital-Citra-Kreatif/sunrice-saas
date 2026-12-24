<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('saas_overrides', function (Blueprint $table): void {
            $table->timestamp('paused_at')->nullable(); // multi-tenant is off, as for a subscription
        });
    }

    public function down(): void
    {
        Schema::table('saas_overrides', function (Blueprint $table): void {
            $table->dropColumn('paused_at');
        });
    }
};
