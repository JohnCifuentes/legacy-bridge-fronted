let recordSelected = null;
let listMerchants = [];

document.addEventListener("DOMContentLoaded", () => {
    loadMerchants();
});

async function loadMerchants() {
    const merchants = await getMerchants();
    listMerchants = merchants;
    renderMerchantTable(merchants);
}

function renderMerchantTable(merchants) {
    const tbody = document.querySelector("#merchant-table-body");
    tbody.innerHTML = "";

    merchants.forEach(m => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${m.name}</td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-primary me-2" onclick="selectMerchantForEdit(${m.merchant_id})">Edit</button>
                <button class="btn btn-sm btn-outline-danger" onclick="removeMerchant(${m.merchant_id})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function saveMerchant(event) {
    event.preventDefault();

    const merchant = { 
        name: document.getElementById("name").value
    };

    if (recordSelected) {
        await updateMerchant(recordSelected.merchant_id, merchant);
        recordSelected = null;
        document.getElementById("buttonCreateEdit").innerText = "Create";
    } else {
        await createMerchant(merchant);
    }

    clear();
    loadMerchants();
}

async function removeMerchant(merchant_id) {
    await deleteMerchant(merchant_id);
    loadMerchants();
}

function selectMerchantForEdit(merchant_id) {
    for(m of listMerchants){
        if(merchant_id == m.merchant_id){
            recordSelected = m;
            document.getElementById("name").value = m.name;
            const submitButton = document.getElementById("buttonCreateEdit");
            submitButton.textContent = "Edit";
        }
    }
}

function clear(){
    recordSelected = null;
    document.getElementById("name").value = null;
    const submitButton = document.getElementById("buttonCreateEdit");
    submitButton.textContent = "Create";
}

document.getElementById("buttonClean").addEventListener("click", (event) => {
    clear();
})

document.getElementById("buttonCreateEdit").addEventListener("click", (event) => {
    saveMerchant(event);
})