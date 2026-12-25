<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Whom the next invoices of a person are made out to. An empty name is that of the account.
        Schema::create('saas_invoice_details', function (Blueprint $table): void {
            $table->foreignId('user_id')->primary()->constrained('users')->cascadeOnDelete();
            $table->string('name', 100);
            $table->string('address', 500);
            $table->string('tax_number', 50);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saas_invoice_details');
    }
};
