<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contratos', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('unidade_id', 64)->nullable();
            $table->foreign('unidade_id')->references('id')->on('unidades')->nullOnDelete();
            $table->date('vigencia_fim')->nullable();
            $table->string('status', 40)->nullable();
            $table->json('dados');
            $table->timestamps();

            $table->index(['unidade_id', 'vigencia_fim']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contratos');
    }
};
