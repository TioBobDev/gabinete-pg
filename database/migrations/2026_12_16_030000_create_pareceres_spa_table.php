<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pareceres_spa', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('tipo', 20)->nullable();
            $table->date('data_documento')->nullable();
            $table->string('contrato_id', 64)->nullable();
            $table->json('dados');
            $table->timestamps();

            $table->index('data_documento');
            $table->index('contrato_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pareceres_spa');
    }
};
