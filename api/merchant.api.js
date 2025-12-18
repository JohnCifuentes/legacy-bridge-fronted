async function createMerchant(payload) {
    const res = await fetch(`${CONFIG.API_BASE_URL}/merchants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    return res.json();
}

async function updateMerchant(merchantId, payload) {
    const res = await fetch(`${`${CONFIG.API_BASE_URL}/merchants`}/${merchantId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    return res.json();
}

async function deleteMerchant(merchantId) {
    const res = await fetch(`${`${CONFIG.API_BASE_URL}/merchants`}/${merchantId}`, {
        method: "DELETE"
    });
    return res.json();
}

async function getMerchantById(merchantId) {
    const res = await fetch(`${`${CONFIG.API_BASE_URL}/merchants`}/${merchantId}`);
    return res.json();
}

async function getMerchants() {
    const res = await fetch(`${CONFIG.API_BASE_URL}/merchants`);
    return res.json();
}