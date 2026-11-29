<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php', api: __DIR__.'/../routes/api.php', commands: __DIR__.'/../routes/console.php', health: '/up')
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->throttleApi();
        // SEC-03: security headers on every response (web, api, health).
        $middleware->append(App\Http\Middleware\SecurityHeaders::class);
    })
    ->withProviders([
        App\Providers\AppServiceProvider::class,
    ])
    ->withExceptions(function (Illuminate\Foundation\Configuration\Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Illuminate\Http\Request $request, Throwable $exception): bool =>
                $request->is('api/*', 'staff/*') || $request->expectsJson()
        );
    })
    ->create();


