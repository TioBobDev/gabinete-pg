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
        Schema::create('objetivos', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('unidade_id', 64)->nullable();
            $table->foreign('unidade_id')->references('id')->on('unidades')->nullOnDelete();
            $table->date('prazo')->nullable();
            $table->string('status', 40)->nullable();
            $table->boolean('arquivada')->default(false);
            $table->json('dados');
            $table->timestamps();

            $table->index(['unidade_id', 'arquivada']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('objetivos');
    }
};
