let recordSelected = null;
let listCategoryDetails = 

document.addEventListener("DOMContentLoaded", () => {
    loadInitialData();
});

async function loadInitialData() {
    const categories = await getCategories();
    renderCategorySelect(categories);

    const details = await getCategoryDetails();
    listCategoryDetails = details;
    renderCategoryDetailsTable(details);
}

function renderCategorySelect(categories) {
    const select = document.getElementById("categorySelect");
    select.innerHTML = `<option value="">Select a category</option>`;

    categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat.category_id;
        option.textContent = cat.name;
        select.appendChild(option);
    });
}

function renderCategoryDetailsTable(details) {
    const tbody = document.querySelector("#category-detail-table-body");
    tbody.innerHTML = "";

    details.forEach(async detail => {
        const tr = document.createElement("tr");
        const category = await getCategoryById(detail.category_id);

        tr.innerHTML = `
            <td>${detail.value}</td>
            <td>${category.name}</td>
            <td>
                <span class="badge ${detail.status === "A" ? "bg-success" : "bg-secondary"}">
                    ${detail.status === "A" ? "Active" : "Inactive"}
                </span>
            </td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-primary me-2" onclick="selectCategoryDetail(${detail.category_detail_id})">Edit</button>
                <button class="btn btn-sm btn-outline-danger" onclick="removeCategoryDetail(${detail.category_detail_id})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

}

async function saveCategoryDetail(event) {
    event.preventDefault();

    const categoryDetail = { 
        category_id: document.getElementById("categorySelect").value,
        value: document.getElementById("value").value,
        status: document.getElementById("status").value
    };

    if (recordSelected) {
        await updateCategoryDetail(recordSelected.category_detail_id, categoryDetail);
        recordSelected = null;
        document.getElementById("buttonCreateEdit").innerText = "Create";
    } else {
        await createCategoryDetail(categoryDetail);
    }

    clear();
    loadInitialData();
}

async function removeCategoryDetail(category_detail_id) {
    await deleteCategoryDetail(category_detail_id);
    loadInitialData();
}

function selectCategoryDetail(category_detail_id) {
    for(c of listCategoryDetails){
        if(category_detail_id == c.category_detail_id){
            recordSelected = c;
            document.getElementById("categorySelect").value = c.category_id;
            document.getElementById("value").value = c.value;
            document.getElementById("status").value = c.status;
            const submitButton = document.getElementById("buttonCreateEdit");
            submitButton.textContent = "Edit";
        }
    }
}

function clear() {
    recordSelected = null;
    document.getElementById("categorySelect").value = null;
    document.getElementById("value").value = null;
    document.getElementById("status").value = 'A';
    const submitButton = document.getElementById("buttonCreateEdit");
    submitButton.textContent = "Crear";
}

document.getElementById("buttonClean").addEventListener("click", (event) => {
    clear();
})

document.getElementById("buttonCreateEdit").addEventListener("click", (event) => {
    saveCategoryDetail(event);
})