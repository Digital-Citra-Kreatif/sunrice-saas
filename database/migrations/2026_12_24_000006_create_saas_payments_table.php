<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Every attempt to pay an invoice.
        Schema::create('saas_payments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('invoice_id')->constrained('saas_invoices')->restrictOnDelete();
            $table->string('method', 20);
            $table->string('reference', 64); // ours
            $table->string('status', 20);
            $table->unsignedBigInteger('amount'); // whole, in the currency
            $table->char('currency', 3);
            $table->string('proof_path')->nullable(); // on the private disk, for as long as it is needed
            $table->json('details'); // the bank account that was shown, and what the customer is told
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('reviewed_at')->nullable();
            $table->dateTime('paid_at')->nullable();
            $table->timestamps();
            $table->unique(['method', 'reference']);
            $table->index(['status', 'created_at']);
        });

        // Last: while it isn't there, the package goes on without any of this.
        Schema::table('saas_subscriptions', function (Blueprint $table): void {
            $table->foreignId('invoice_id')->nullable()->constrained('saas_invoices')->restrictOnDelete(); // what paid for this period, null for one that was given
        });
    }

    public function down(): void
    {
        Schema::table('saas_subscriptions', fn (Blueprint $table) => $table->dropConstrainedForeignId('invoice_id'));
        Schema::dropIfExists('saas_payments');
    }
};
