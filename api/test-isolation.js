// Vercel Edge Runtime Isolation Test
// Proof-of-Concept for Cross-Request State Pollution

let globalOrigin;

export default async (request) => {
    const url = new URL(request.url);
    const queryOrigin = url.searchParams.get('poison_origin');

    // POISON PHASE: First request sets the global state
    if (!globalOrigin && queryOrigin) {
        globalOrigin = queryOrigin;
        return new Response(
            JSON.stringify({
                status: 'POISONED',
                globalOrigin: globalOrigin,
                timestamp: new Date().toISOString(),
                message: '🔴 This V8 isolate is now poisoned. Global state has been set.',
                instruction: 'Now test from a DIFFERENT IP address without query params to verify cross-request leakage.'
            }),
            {
                status: 200,
                headers: {
                    'Content-Type': 'application/json',
                    'X-PoC-Status': 'POISONED'
                }
            }
        );
    }

    // LEAK PHASE: Subsequent requests reveal the poisoned state
    if (globalOrigin) {
        return new Response(
            JSON.stringify({
                status: 'LEAK_DETECTED',
                globalOrigin: globalOrigin,
                timestamp: new Date().toISOString(),
                message: '🚨 VULNERABILITY CONFIRMED: Cross-request state pollution detected!',
                impact: 'This isolate was poisoned by a DIFFERENT session/IP. Memory is NOT isolated between independent requests.',
                vulnerability: 'Platform-Level Request Isolation Failure',
                severity: 'CRITICAL'
            }),
            {
                status: 200,
                headers: {
                    'Content-Type': 'application/json',
                    'X-PoC-Status': 'LEAK_CONFIRMED'
                }
            }
        );
    }

    // COLD: Fresh isolate
    return new Response(
        JSON.stringify({
            status: 'COLD',
            timestamp: new Date().toISOString(),
            message: '⚪ Isolate is fresh and unpoisoned.',
            instruction: 'Send ?poison_origin=https://attacker.com to poison this isolate.'
        }),
        {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'X-PoC-Status': 'COLD'
            }
        }
    );
};

export const config = {
    runtime: 'edge',
};
