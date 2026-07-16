# Route coverage matrix

This matrix is the audit checklist against `routes/api.php`: **47 Laravel route entries**. The trip update entry accepts two HTTP verbs, so it represents 48 method/path operations.

Legend: Public = no route middleware; Token = `auth:sanctum`.

| # | Method | Path | Auth | Handler | Documentation |
|---:|---|---|---|---|---|
| 1 | GET | `/api/trips/details` | Public | `TripController@indexWithDetails` | [Trips](endpoints/trips.md) |
| 2 | GET | `/api/trips` | Public | `TripController@index` | [Trips](endpoints/trips.md) |
| 3 | POST | `/api/trips` | Public | `TripController@store` | [Trips](endpoints/trips.md) |
| 4 | GET | `/api/trips/{trip}` | Public | `TripController@show` | [Trips](endpoints/trips.md) |
| 5 | PUT, PATCH | `/api/trips/{trip}` | Public | `TripController@update` | [Trips](endpoints/trips.md) |
| 6 | DELETE | `/api/trips/{trip}` | Public | `TripController@destroy` | [Trips](endpoints/trips.md) |
| 7 | GET | `/api/lodgings` | Public | `HotelManagementController@index` | [Lodgings](endpoints/lodgings.md) |
| 8 | GET | `/api/lodgings/{hotel}` | Public | `HotelManagementController@show` | [Lodgings](endpoints/lodgings.md) |
| 9 | GET | `/api/transit-providers` | Public | `TransitProviderController@index` | [Transit providers](endpoints/transit-providers.md) |
| 10 | GET | `/api/transit-providers/{transport_company}` | Public | `TransitProviderController@show` | [Transit providers](endpoints/transit-providers.md) |
| 11 | GET | `/api/travel-paths` | Public | `ItineraryManagerController@index` | [Travel paths](endpoints/travel-paths.md) |
| 12 | GET | `/api/travel-paths/{travelRoute}` | Public | `ItineraryManagerController@show` | [Travel paths](endpoints/travel-paths.md) |
| 13 | POST | `/api/register` | Public | `AuthController@register` | [Authentication](endpoints/authentication.md) |
| 14 | POST | `/api/verify-account` | Public | `AuthController@verifyAccount` | [Authentication](endpoints/authentication.md) |
| 15 | POST | `/api/login` | Public | `AuthController@login` | [Authentication](endpoints/authentication.md) |
| 16 | POST | `/api/forget-password` | Public | `AuthController@forgetPassword` | [Authentication](endpoints/authentication.md) |
| 17 | POST | `/api/verify-code` | Public | `AuthController@verifyCode` | [Authentication](endpoints/authentication.md) |
| 18 | POST | `/api/reset-password` | Public | `AuthController@resetPassword` | [Authentication](endpoints/authentication.md) |
| 19 | GET | `/api/trip-request-types` | Public | `TripRequestController@getRequestTypes` | [Trip requests](endpoints/trip-requests.md) |
| 20 | GET | `/api/booking-types` | Public | `BookingController@getBookingTypes` | [Bookings](endpoints/bookings.md) |
| 21 | GET | `/api/user` | Token | Route closure | [Authentication](endpoints/authentication.md) |
| 22 | GET | `/api/profile` | Token | `AuthController@profile` | [Authentication](endpoints/authentication.md) |
| 23 | POST | `/api/logout` | Token | `AuthController@logout` | [Authentication](endpoints/authentication.md) |
| 24 | POST | `/api/trip-requests` | Token | `TripRequestController@store` | [Trip requests](endpoints/trip-requests.md) |
| 25 | GET | `/api/trip-requests/{id}` | Token | `TripRequestController@show` | [Trip requests](endpoints/trip-requests.md) |
| 26 | GET | `/api/my-trip-requests` | Token | `TripRequestController@myRequests` | [Trip requests](endpoints/trip-requests.md) |
| 27 | PUT | `/api/trip-requests/{id}/status` | Token | `TripRequestController@updateStatus` | [Trip requests](endpoints/trip-requests.md) |
| 28 | PUT | `/api/trip-requests/{id}` | Token | Missing `TripRequestController@update` | [Trip requests](endpoints/trip-requests.md) |
| 29 | DELETE | `/api/trip-requests/{id}` | Token | Missing `TripRequestController@destroy` | [Trip requests](endpoints/trip-requests.md) |
| 30 | POST | `/api/bookings` | Token | `BookingController@store` | [Bookings](endpoints/bookings.md) |
| 31 | GET | `/api/my-bookings` | Token | `BookingController@myBookings` | [Bookings](endpoints/bookings.md) |
| 32 | PATCH | `/api/bookings/{id}/status` | Token | `BookingController@updateStatus` | [Bookings](endpoints/bookings.md) |
| 33 | PUT | `/api/bookings/{id}` | Token | `BookingController@update` | [Bookings](endpoints/bookings.md) |
| 34 | DELETE | `/api/bookings/{id}` | Token | `BookingController@destroy` | [Bookings](endpoints/bookings.md) |
| 35 | POST | `/api/payments/pay` | Token | `PaymentController@pay` | [Payments](endpoints/payments.md) |
| 36 | GET | `/api/my-payments` | Token | `PaymentController@myPayments` | [Payments](endpoints/payments.md) |
| 37 | POST | `/api/lodgings` | Token | `HotelManagementController@store` | [Lodgings](endpoints/lodgings.md) |
| 38 | PUT | `/api/lodgings/{hotel}` | Token | `HotelManagementController@update` | [Lodgings](endpoints/lodgings.md) |
| 39 | DELETE | `/api/lodgings/{hotel}` | Token | `HotelManagementController@destroy` | [Lodgings](endpoints/lodgings.md) |
| 40 | POST | `/api/transit-providers` | Token | `TransitProviderController@store` | [Transit providers](endpoints/transit-providers.md) |
| 41 | PUT | `/api/transit-providers/{transportCompany}` | Token | `TransitProviderController@update` | [Transit providers](endpoints/transit-providers.md) |
| 42 | DELETE | `/api/transit-providers/{transportCompany}` | Token | `TransitProviderController@destroy` | [Transit providers](endpoints/transit-providers.md) |
| 43 | POST | `/api/travel-paths` | Token | `ItineraryManagerController@store` | [Travel paths](endpoints/travel-paths.md) |
| 44 | PUT | `/api/travel-paths/{travelRoute}` | Token | `ItineraryManagerController@update` | [Travel paths](endpoints/travel-paths.md) |
| 45 | DELETE | `/api/travel-paths/{travelRoute}` | Token | `ItineraryManagerController@destroy` | [Travel paths](endpoints/travel-paths.md) |
| 46 | PUT | `/api/trips/{trip}/accept` | Token | `TripController@acceptTrip` | [Trips](endpoints/trips.md) |
| 47 | PUT | `/api/trips/{trip}/reject` | Token | `TripController@rejectTrip` | [Trips](endpoints/trips.md) |

`TransitProviderController::getCompanyTrips()` is not included because no route exposes it.
