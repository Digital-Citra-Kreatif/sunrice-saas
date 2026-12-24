<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('saas_products', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedInteger('sort')->default(0);
            $table->char('currency', 3);
            $table->unsignedBigInteger('monthly_price')->nullable(); // null = not offered, and 0 is free
            $table->unsignedBigInteger('yearly_price')->nullable();
            $table->unsignedSmallInteger('trial_days')->default(0);
            // Limits and features by key, as an override has them: null = unlimited, a feature is 0 or 1.
            $table->json('includes');
            $table->boolean('active')->default(true); // false = no longer sold
            $table->timestamp('used_at')->nullable(); // since then it can't be deleted
            $table->timestamps();
        });

        // One for each person, also when it is over. The status is the truth: dates say when it moves on.
        Schema::create('saas_subscriptions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->restrictOnDelete();
            $table->foreignId('product_id')->constrained('saas_products')->restrictOnDelete();
            $table->string('interval', 10);
            $table->string('status', 20);
            $table->json('includes'); // of the product, copied when a period starts
            $table->dateTime('starts_at');
            $table->dateTime('ends_at')->nullable(); // null = never
            $table->dateTime('grace_ends_at')->nullable();
            $table->dateTime('cancelled_at')->nullable();
            $table->dateTime('trialed_at')->nullable(); // they had their trial
            $table->dateTime('paused_at')->nullable(); // multi-tenant is off
            $table->dateTime('extended_at')->nullable(); // they had days because an end was noticed late
            $table->foreignId('next_product_id')->nullable()->constrained('saas_products')->restrictOnDelete();
            $table->string('next_interval', 10)->nullable();
            $table->timestamps();
            $table->index(['status', 'ends_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saas_subscriptions');
        Schema::dropIfExists('saas_products');
    }
};
