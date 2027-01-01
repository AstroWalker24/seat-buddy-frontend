const apiUrl = process.env.EXPO_PUBLIC_SEAT_BUDDY_API_URL?.trim() ?? '';
export const liveBookingLookupEnabled = __DEV__ && apiUrl != '';

/**
 * @param {string} pnr
 * @param {string} accessToken
 * @param {AbortController} controller
 * @returns {Promise<ReturnType<typeof import('../preview/booking-lookup').lookupPreviewBooking> | { error: string }>}
 */
export async function lookupLiveBooking(pnr, accessToken, controller) {
    let endpoint;
    try {
        const origin = new URL(apiUrl);
        if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) {
            return {error: 'Set the Seat Buddy API URL to an HTTPS origin.'};
        }
        endpoint = new URL('/v1/booking-lookups', origin).toString();
    }
    catch {
        return { error: 'Set a valid HTTPS origin for the seat buddy API URL'};
    }

    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify({pnr}),
            signal: controller.signal,
        });

        if (response.status === 401) return { error: 'Enter a fresh Seat Buddy access token'};
        if (response.status === 404) return {state: 'notFound'};
        if (response.status === 422) return { error: "Check the 10-digit PNR and try again"};
        if (response.status === 429) return {error: "Lookup limit reached. Try again Later"};
        if (!response.ok) return {state: "unavailable"};

        const { data } = await response.json();
        if (typeof data?.train_number !== 'string' || !data.train_number.trim()) {
            return { state: "unavailable" };
        }
        return { state: "found", booking: data, canDemo: false };
    }
    catch {
        return { state: "unavailable" };
    }
    finally {
        clearTimeout(timeout);
    }
}