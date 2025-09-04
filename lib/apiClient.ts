export async function apiClient<T = any>(
    input: RequestInfo,
    init?: RequestInit
): Promise<T> {
    const res = await fetch(input, {
        ...init,
        headers: {
            "Content-Type": "application/json",
            ...(init?.headers || {}),
        },
    });

    if (res.status === 401) {
        // if (typeof window !== "undefined") {
        //     window.location.href = "/auth/login";
        // }
        throw new Error("Unauthorized");
    }

    if (res.status === 403) {
        // if (typeof window !== "undefined") {
        //     window.location.href = "/403";
        // }
        throw new Error("Forbidden");
    }

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || res.statusText);
    }

    return res.json();
}
