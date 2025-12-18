async function createTransaction(payload) {
    try {
        const res = await fetch(`${CONFIG.API_BASE_URL}/transactions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(`Error ${res.status}: ${data.error || res.statusText}`);
        }

        return data;
    } catch (err) {
        console.error("Error en createTransaction:", err);
        throw err;
    }
}

async function updateTransaction(id, payload) {
    const res = await fetch(`${`${CONFIG.API_BASE_URL}/transactions`}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    return res.json();
}

async function deleteTransaction(id) {
    const res = await fetch(`${`${CONFIG.API_BASE_URL}/transactions`}/${id}`, {
        method: "DELETE"
    });
    return res.json();
}

async function getTransactionById(id) {
    const res = await fetch(`${`${CONFIG.API_BASE_URL}/transactions`}/${id}`);
    return res.json();
}

async function getTransactions() {
    const res = await fetch(`${CONFIG.API_BASE_URL}/transactions`);
    return res.json();
}