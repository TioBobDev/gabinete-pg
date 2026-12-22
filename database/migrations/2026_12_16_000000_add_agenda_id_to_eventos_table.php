<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Each event belongs to one agenda: null is the Procurador-Geral's agenda,
     * a unit id is that Subprocuradoria's agenda.
     */
    public function up(): void
    {
        Schema::table('eventos', function (Blueprint $table) {
            $table->string('agenda_id', 64)->nullable()->after('data')->index();
            $table->foreign('agenda_id')->references('id')->on('unidades')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('eventos', function (Blueprint $table) {
            $table->dropForeign(['agenda_id']);
            $table->dropColumn('agenda_id');
        });
    }
};
