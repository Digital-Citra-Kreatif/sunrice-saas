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
            $table->unsignedBigInteger('refunded_amount')->default(0); // all that was given back of it
        });
    }

    public function down(): void
    {
        Schema::table('saas_payments', function (Blueprint $table): void {
            $table->dropColumn('refunded_amount');
        });
    }
};
