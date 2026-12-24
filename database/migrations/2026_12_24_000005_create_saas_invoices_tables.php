<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('saas_sequences', function (Blueprint $table): void {
            $table->string('key', 20)->primary();
            $table->unsignedBigInteger('value'); // the last that was given
            $table->unsignedSmallInteger('year'); // and the year it was given in
        });

        // What was issued stays as it is: only the status and the dates that go with it move on.
        Schema::create('saas_invoices', function (Blueprint $table): void {
            $table->id();
            $table->string('number', 64)->unique();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->string('status', 20);
            $table->foreignId('product_id')->constrained('saas_products')->restrictOnDelete(); // what paying it starts
            $table->string('interval', 10);
            $table->dateTime('period_start')->nullable(); // null until it is paid
            $table->dateTime('period_end')->nullable();
            $table->json('product'); // copies, as they were when it was issued
            $table->json('customer');
            $table->json('seller');
            $table->json('lines');
            $table->char('currency', 3);
            $table->unsignedBigInteger('subtotal'); // without tax, whole, in the currency
            $table->unsignedSmallInteger('tax_rate'); // in hundredths of a percent: 1100 is 11%
            $table->boolean('tax_included');
            $table->unsignedBigInteger('tax');
            $table->unsignedBigInteger('total');
            $table->dateTime('issued_at');
            $table->dateTime('due_at');
            $table->dateTime('paid_at')->nullable();
            $table->dateTime('voided_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'status']);
            $table->index(['status', 'due_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saas_invoices');
        Schema::dropIfExists('saas_sequences');
    }
};
