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
            $table->boolean('renews')->default(false); // for the period that follows, instead of one that starts when it is paid
            $table->unsignedBigInteger('credit')->default(0); // for days that were paid and not used, taken off the price
            $table->unsignedBigInteger('worth')->default(0); // what its period was given for, credit included: the price, once it is paid
            $table->unsignedBigInteger('credited')->default(0); // how much of its total went to a later one
            $table->json('credits')->nullable(); // which ones its own credit came from, and how much of the total of each
            $table->unsignedTinyInteger('reminded')->default(0); // the last mail about paying it
        });

        // Last: while it isn't there, the package goes on without any of this.
        Schema::table('saas_subscriptions', function (Blueprint $table): void {
            $table->unsignedSmallInteger('grace_days')->default(0); // of grace that nobody paid for: not those that came from our side
            $table->dateTime('graced_until')->nullable(); // when they had the last of them
            $table->dateTime('paid_until')->nullable(); // the end that was paid for, whatever staff made of ends_at
            $table->foreignId('next_invoice_id')->nullable()->constrained('saas_invoices')->restrictOnDelete(); // paid early, for the next period
        });
    }

    public function down(): void
    {
        Schema::table('saas_subscriptions', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('next_invoice_id');
            $table->dropColumn(['grace_days', 'graced_until', 'paid_until']);
        });
        Schema::table('saas_invoices', function (Blueprint $table): void {
            $table->dropColumn(['renews', 'credit', 'worth', 'credited', 'credits', 'reminded']);
        });
    }
};
