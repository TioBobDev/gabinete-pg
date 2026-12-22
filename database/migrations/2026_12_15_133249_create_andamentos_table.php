<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('andamentos', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('objetivo_id', 64)->nullable();
            $table->foreign('objetivo_id')->references('id')->on('objetivos')->cascadeOnDelete();
            $table->foreignId('autor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('registrado_em')->nullable();
            $table->json('dados');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('andamentos');
    }
};
