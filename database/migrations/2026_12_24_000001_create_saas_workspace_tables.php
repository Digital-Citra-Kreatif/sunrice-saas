<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('saas_workspaces', function (Blueprint $table): void {
            $table->id();
            // The only record of who owns it. An owner can't be deleted.
            $table->foreignId('owner_id')->constrained('users')->restrictOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('inactive_reason', 20)->nullable(); // null = active
            $table->timestamps();
            $table->index(['owner_id', 'inactive_reason']);
        });

        // Everyone but the owner. A row without a user is an open invitation.
        Schema::create('saas_members', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('workspace_id')->constrained('saas_workspaces')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->index()->constrained('users')->cascadeOnDelete();
            $table->string('email')->nullable(); // in lowercase, only while invited
            $table->string('role', 20);
            // Of an open invitation: the SHA-256 of the token in its link.
            $table->char('token', 64)->nullable()->unique();
            // Who sent it, also after it is accepted.
            $table->foreignId('invited_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('offered_at')->nullable(); // the owner offers them the workspace
            $table->timestamps();
            $table->unique(['workspace_id', 'user_id']);
            $table->unique(['workspace_id', 'email']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saas_members');
        Schema::dropIfExists('saas_workspaces');
    }
};
