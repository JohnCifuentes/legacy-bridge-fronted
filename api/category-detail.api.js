async function createCategoryDetail(categoryDetail) {
    const response = await fetch(`${CONFIG.API_BASE_URL}/category-details`, {
        method: "POST",
        headers: {
        "Content-Type": "application/json",
        },
        body: JSON.stringify(categoryDetail),
    });
    if (!response.ok) {
        throw new Error("Error creando category detail");
    }
    return response.json();
}

async function updateCategoryDetail(category_detail_id, categoryDetail) {
    const response = await fetch(`${CONFIG.API_BASE_URL}/category-details/${category_detail_id}`, {
        method: "PUT",
        headers: {
        "Content-Type": "application/json",
        },
        body: JSON.stringify(categoryDetail),
    });

    if (!response.ok) {
        let errorMessage;
        try {
            const errorData = await response.json();
            errorMessage = errorData.error || JSON.stringify(errorData);
        } catch {
            errorMessage = await response.text();
        }
        throw new Error(errorMessage);

    }
    return response.json();
}

async function deleteCategoryDetail(category_detail_id) {
    const response = await fetch(`${CONFIG.API_BASE_URL}/category-details/${category_detail_id}`, {
        method: "DELETE",
    });

    if (!response.ok) {
        throw new Error("Error eliminando category detail");
    }
}

async function getCategoryDetails() {
    const response = await fetch(`${CONFIG.API_BASE_URL}/category-details`);
    if (!response.ok) {
        throw new Error("Error obteniendo category details");
    }
    return response.json();
}