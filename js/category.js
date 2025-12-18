let recordSelected = null;
let listCategories = [];

document.addEventListener("DOMContentLoaded", () => {
    loadCategories();
});

async function loadCategories() {
    try {
        let categories = await getCategories();
        listCategories = categories;
        renderCategories(categories);
    } catch (error) {
        console.error(error);
    }
}

function renderCategories(categories) {
    const tbody = document.getElementById("categories-table-body");
    tbody.innerHTML = "";
    categories.forEach(cat => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
        <td>${cat.name}</td>
        <td>${cat.description || ""}</td>
        <td>
            <span class="badge ${cat.status === "A" ? "bg-success" : "bg-secondary"}">
                ${cat.status === "A" ? "Active" : "Inactive"}
            </span>
        </td>
        <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-2" onclick="selectCategoryForEdit(${cat.category_id})">Edit</button>
            <button class="btn btn-sm btn-outline-danger" onclick="removeCategory(${cat.category_id})">Delete</button>
        </td>
        `;
        tbody.appendChild(tr);
    });
}

async function saveCategory(event) {
    event.preventDefault();

    const category = {
        name: document.getElementById("name").value,
        description: document.getElementById("description").value,
        status: document.getElementById("status").value
    };

    if (recordSelected) {
        await updateCategory(recordSelected.category_id, category);
        recordSelected = null; 
        document.getElementById("buttonCreateEdit").innerText = "Crear"; 
    } else {
        await createCategory(category);
        
    }

    clear();
    loadCategories();
}

async function removeCategory(category_id) {
    await deleteCategory(category_id);
    loadCategories();
}

function selectCategoryForEdit(category_id) {
    for(c of listCategories){
        if(category_id == c.category_id){
            recordSelected = c;
            document.getElementById("name").value = c.name;
            document.getElementById("description").value = c.description;
            document.getElementById("status").value = c.status;
            const submitButton = document.getElementById("buttonCreateEdit");
            submitButton.textContent = "Edit";
        }
    }
}

function clear(){
    recordSelected = null;
    document.getElementById("name").value = null;
    document.getElementById("description").value = null;
    document.getElementById("status").value = 'A';
    const submitButton = document.getElementById("buttonCreateEdit");
    submitButton.textContent = "Create";
}

document.getElementById("buttonClean").addEventListener("click", (event) => {
    clear();
})

document.getElementById("buttonCreateEdit").addEventListener("click", (event) => {
    saveCategory(event);
})