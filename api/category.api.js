async function createCategory(category) {
    const response = await fetch(`${CONFIG.API_BASE_URL}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(category)
    });
    return response.json();
}

async function updateCategory(categoryId, category) {
    const response = await fetch(`${CONFIG.API_BASE_URL}/categories/${categoryId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(category)
    });
    return response.json();
}

async function deleteCategory(categoryId) {
    await fetch(`${CONFIG.API_BASE_URL}/categories/${categoryId}`, {
        method: "DELETE"
    });
}

async function getCategoryById(categoryId) {
    const response = await fetch(`${CONFIG.API_BASE_URL}/categories/${categoryId}`);
    if (!response.ok) {
        throw new Error("Error obteniendo categoría");
    }
    return await response.json();
}

async function getCategories() {
    const response = await fetch(`${CONFIG.API_BASE_URL}/categories`);
    if (!response.ok) {
        throw new Error("Error obteniendo categorías");
    }
    return await response.json();
}
