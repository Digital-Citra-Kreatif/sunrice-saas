<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('saas_invoices', function (Blueprint $table): void {
            $table->dateTime('paused_at')->nullable(); // since when the app is single tenant, so that nobody can pay it
        });
    }

    public function down(): void
    {
        Schema::table('saas_invoices', function (Blueprint $table): void {
            $table->dropColumn('paused_at');
        });
    }
};
