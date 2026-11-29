<?php

namespace App\Services;

/**
 * Smaller WebP copies of uploaded product photos, made on first request and
 * kept next to the original ({id}-{width}.webp). A product card is ~300px wide;
 * sending it the full 1600px upload cost about five times the bytes.
 */
final class MediaVariants
{
    /** Widths the storefront may ask for; anything else gets the original. */
    public const WIDTHS = [480, 960];

    /** Path of the variant for $original at $width, creating it if needed. */
    public static function variant(string $original, int $width): string
    {
        $target = preg_replace('/\.webp$/', '', $original).'-'.$width.'.webp';
        if (is_file($target) && filemtime($target) >= filemtime($original)) {
            return $target;
        }
        if (!function_exists('imagewebp')) {
            return $original;
        }

        $size = @getimagesize($original);
        if (!$size || $size[0] <= $width) {
            return $original; // already small enough
        }
        $source = @imagecreatefromwebp($original);
        if (!$source) {
            return $original;
        }
        $height = max(1, (int) round($size[1] * $width / $size[0]));
        $scaled = imagescale($source, $width, $height, IMG_BICUBIC);
        if (!$scaled) {
            return $original;
        }

        // Write to a temp file and rename, so a concurrent request never reads a half-written image.
        $temp = $target.'.'.bin2hex(random_bytes(4)).'.tmp';
        $ok = imagewebp($scaled, $temp, 82);
        if (!$ok || !@rename($temp, $target)) {
            @unlink($temp);
            return $original;
        }
        return $target;
    }
}
