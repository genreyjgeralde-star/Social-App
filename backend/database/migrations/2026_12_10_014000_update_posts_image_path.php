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
        Schema::table('posts', function (Blueprint $table) {
            // Drop old image_url if exists
            if (Schema::hasColumn('posts', 'image_url')) {
                $table->dropColumn('image_url');
            }
            // Add image_path if not exists
            if (!Schema::hasColumn('posts', 'image_path')) {
                $table->string('image_path')->nullable()->after('description');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            if (!Schema::hasColumn('posts', 'image_url')) {
                $table->string('image_url')->nullable()->after('description');
            }
            if (Schema::hasColumn('posts', 'image_path')) {
                $table->dropColumn('image_path');
            }
        });
    }
};