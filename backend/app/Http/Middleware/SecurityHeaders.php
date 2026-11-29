<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * SEC-03: Laravel returned no security headers at all, and nginx only covered
 * some locations (an add_header inside a location drops the server-level ones).
 *
 * Every Laravel response is JSON or an image, never an HTML page, so the CSP
 * here is the strictest possible: load nothing, embed nowhere. The SPA's own,
 * looser CSP is set by nginx for the HTML (deploy/security-headers.conf).
 * HSTS belongs where TLS terminates (the proxy), not here.
 */
final class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        $headers = $response->headers;

        $headers->set('X-Content-Type-Options', 'nosniff');
        $headers->set('X-Frame-Options', 'DENY');
        $headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
        $headers->set('Cross-Origin-Opener-Policy', 'same-origin');
        if (!$headers->has('Content-Security-Policy')) {
            $headers->set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
        }

        return $response;
    }
}
