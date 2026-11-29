<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * SEC-05: encrypt customer phone/name in whatsapp_queue at rest.
 * Encrypted values are long, so the short string columns become text, then
 * existing plain-text rows are encrypted in place. Idempotent: rows that are
 * already encrypted are left alone.
 */
return new class extends Migration
{
    private const COLUMNS = ['customer_phone', 'customer_name', 'message', 'admin_send_url'];

    public function up(): void
    {
        if (!Schema::hasTable('whatsapp_queue')) {
            return;
        }
        Schema::table('whatsapp_queue', function (Blueprint $table): void {
            $table->text('customer_phone')->change();
            $table->text('customer_name')->default('')->change();
        });

        DB::table('whatsapp_queue')->orderBy('id')->chunkById(200, function ($rows): void {
            foreach ($rows as $row) {
                $update = [];
                foreach (self::COLUMNS as $column) {
                    $value = (string) ($row->$column ?? '');
                    if ($value === '' || $this->isEncrypted($value)) {
                        continue;
                    }
                    $update[$column] = Crypt::encryptString($value);
                }
                if ($update) {
                    DB::table('whatsapp_queue')->where('id', $row->id)->update($update);
                }
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('whatsapp_queue')) {
            return;
        }
        // Decrypt back to plain text so the old code keeps working; keep the
        // wider text columns (narrowing them could truncate data).
        DB::table('whatsapp_queue')->orderBy('id')->chunkById(200, function ($rows): void {
            foreach ($rows as $row) {
                $update = [];
                foreach (self::COLUMNS as $column) {
                    $value = (string) ($row->$column ?? '');
                    if ($value !== '' && $this->isEncrypted($value)) {
                        $update[$column] = Crypt::decryptString($value);
                    }
                }
                if ($update) {
                    DB::table('whatsapp_queue')->where('id', $row->id)->update($update);
                }
            }
        });
    }

    private function isEncrypted(string $value): bool
    {
        try {
            Crypt::decryptString($value);
            return true;
        } catch (\Throwable) {
            return false;
        }
    }
};
