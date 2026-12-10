const API_BASE_URL = "http://localhost:8082/api";

// ==============================
// COMMON API REQUEST FUNCTION
// ==============================

async function apiRequest(endpoint, options = {}) {

    try {

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,

                headers: {
                    "Content-Type": "application/json",
                    ...(options.headers || {})
                }
            }
        );

        const data =
            await response
                .json()
                .catch(() => null);

        if (!response.ok) {

            throw new Error(
                data?.message ||
                "Something went wrong."
            );
        }

        return data;

    } catch (error) {

        console.error(
            "API Error:",
            error
        );

        throw error;
    }
}


// ==============================
// GET
// ==============================

async function apiGet(endpoint) {

    return apiRequest(
        endpoint,
        {
            method: "GET"
        }
    );
}


// ==============================
// POST
// ==============================

async function apiPost(
    endpoint,
    data
) {

    return apiRequest(
        endpoint,
        {
            method: "POST",
            body: JSON.stringify(data)
        }
    );
}


// ==============================
// PUT
// ==============================

async function apiPut(
    endpoint,
    data
) {

    return apiRequest(
        endpoint,
        {
            method: "PUT",
            body: JSON.stringify(data)
        }
    );
}


// ==============================
// DELETE
// ==============================

async function apiDelete(
    endpoint
) {

    return apiRequest(
        endpoint,
        {
            method: "DELETE"
        }
    );
}