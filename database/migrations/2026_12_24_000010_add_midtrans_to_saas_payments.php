<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('saas_payments', function (Blueprint $table): void {
            $table->dateTime('check_at')->nullable()->index(); // when to ask Midtrans about it again
        });
    }

    public function down(): void
    {
        Schema::table('saas_payments', function (Blueprint $table): void {
            $table->dropIndex(['check_at']);
            $table->dropColumn('check_at');
        });
    }
};
