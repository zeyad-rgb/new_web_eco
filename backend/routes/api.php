<?php

use App\Http\Controllers\ShopController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // PERF-05: the catalog has its own, higher limit (shoppers behind one carrier NAT
    // share an IP). Without this the global 120/min API limit applied on top and won.
    Route::get('/products', [ShopController::class, 'catalog'])
        ->withoutMiddleware('throttle:api')
        ->middleware('throttle:catalog');
    Route::post('/orders', [ShopController::class, 'order'])->middleware(['web', 'throttle:orders']);
    Route::post('/orders/track', [ShopController::class, 'trackOrder'])->middleware('throttle:orders');
});
