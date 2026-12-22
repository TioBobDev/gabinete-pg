<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Meeting requests from a Subprocuradoria to the Procurador-Geral.
     */
    public function up(): void
    {
        Schema::create('pedidos_reuniao', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('unidade_id', 64)->nullable();
            $table->foreign('unidade_id')->references('id')->on('unidades')->nullOnDelete();
            $table->string('status', 20)->default('pendente')->index();
            $table->json('dados');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pedidos_reuniao');
    }
};
