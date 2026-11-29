<?php

namespace App\Services;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;

/**
 * SEC-05: the WhatsApp queue copied customer phone numbers and names in plain
 * text, although orders keep the same data encrypted. Every write goes through
 * here so those columns are encrypted at rest; reads decrypt for the admin view.
 */
final class WhatsAppQueue
{
    /** Columns that contain the customer's phone number or name. */
    private const PRIVATE_COLUMNS = ['customer_phone', 'customer_name', 'message', 'admin_send_url'];

    public static function insert(array $row): void
    {
        foreach (self::PRIVATE_COLUMNS as $column) {
            if (array_key_exists($column, $row)) {
                $row[$column] = Crypt::encryptString((string) $row[$column]);
            }
        }
        DB::table('whatsapp_queue')->insert($row);
    }

    /** Newest rows first, decrypted for staff. */
    public static function latest(int $limit): Collection
    {
        return DB::table('whatsapp_queue')->orderByDesc('id')->limit($limit)->get()->map([self::class, 'decrypt']);
    }

    public static function decrypt(object $row): object
    {
        foreach (self::PRIVATE_COLUMNS as $column) {
            if (!isset($row->$column) || $row->$column === '') {
                continue;
            }
            try {
                $row->$column = Crypt::decryptString($row->$column);
            } catch (\Throwable) {
                // Row written before encryption: already plain text.
            }
        }
        return $row;
    }
}
