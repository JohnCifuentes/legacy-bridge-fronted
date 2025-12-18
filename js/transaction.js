const state = {
    merchants: [],
    categories: [],
    categoryDetails: [],
    transactions: []
};

document.addEventListener("DOMContentLoaded", () => {
    loadTransactions();
    loadMerchants();
    loadCategories();
    loadCategoryDetails();
});

async function loadTransactions() {
    const transactions = await getTransactions();
    state.transactions = transactions;
    renderTransactionTable(transactions);
}

async function loadMerchants(){
    const merchants = await getMerchants();
    renderMerchants(merchants);
}

function renderMerchants(merchants){
    state.merchants = merchants;
    const select = document.getElementById("merchantSelect");
    select.innerHTML = `<option value="">Select merchant</option>`;
    merchants.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat.merchant_id;
        option.textContent = cat.name;
        select.appendChild(option);
    });
}

async function loadCategories(){
    const categories = await getCategories();
    renderCategories(categories);
}

function renderCategories(categories){
    state.categories = categories;
    const select = document.getElementById("categorySelect");
    select.innerHTML = `<option value="">Select a category</option>`;
    categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat.category_id;
        option.textContent = cat.name;
        select.appendChild(option);
    });
}

async function loadCategoryDetails(){
    const categoryDetails = await getCategoryDetails();
    renderCategoryDetails(categoryDetails);
}

function renderCategoryDetails(categoryDetails){
    state.categoryDetails = categoryDetails;
}

function renderTransactionTable(transactions) {
    const tbody = document.querySelector("#transaction-table-body");
    tbody.innerHTML = "";
    transactions.forEach(transaction => {
        getNameMerchantCategory(tbody, transaction);
    });
}

async function getNameMerchantCategory(tbody, transaction){
    const merchant = await getMerchantById(transaction.merchant_id);
    const category = await getCategoryById(transaction.category_id);
    renderTransactionTableNewRow(tbody, transaction, merchant, category);
}

function renderTransactionTableNewRow(tbody, transaction, merchant, category){
    const tr = document.createElement("tr");

    // Formateos
    const formattedDate = new Date(transaction.transaction_date).toLocaleDateString('es-CO');
    const formattedAmount = new Intl.NumberFormat('es-CO', { style: 'currency', currency: transaction.currency || 'COP' }).format(transaction.amount);

    tr.innerHTML = `
        <td>${transaction.transaction_reference}</td>
        <td>${formattedDate}</td>
        <td>${merchant.name}</td>
        <td>${category.name}</td>
        <td>${transaction.description}</td>
        <td>${formattedAmount}</td>
        <td>${transaction.currency}</td>
    `;
    tbody.appendChild(tr);
}


async function getLegacyApi() {
    try {
        const res = await fetch("http://localhost:8080/api/legacy/transactions", {
            method: "GET",
            headers: {
                "Accept": "application/xml"
            }
        });

        if (!res.ok) throw new Error("Error al obtener transacciones");

        const xmlText = await res.text(); // obtenemos como texto
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "application/xml");

        return xmlDoc;
    } catch (err) {
        console.error("Error fetching legacy transactions:", err);
    }
}

function countOrderedMatches(keyword, word) {
    let matchCount = 0;
    let keywordIndex = 0;
    for (let i = 0; i < word.length && keywordIndex < keyword.length; i++) {
        if (word[i] === keyword[keywordIndex]) {
            matchCount++;
            keywordIndex++;
        }
    }
    return matchCount;
}

function calculateSimilarity(keyword, description) {
    if (!keyword || !description) return 0;
    keyword = keyword.toUpperCase();
    description = description.toUpperCase();
    const words = description.split(/\s+/);
    let maxMatches = 0;
    for (let word of words) {
        const matches = countOrderedMatches(keyword, word);
        maxMatches = Math.max(maxMatches, matches);
    }
    return Math.floor((maxMatches / keyword.length) * 100);
}

function getMerchantId(description, merchants) {
    for (let merchant of merchants) {
        if (calculateSimilarity(merchant.name, description) > 90) {
            return merchant.merchant_id;
        }
    }
    return 0;
}

function getCategoryId(description, categoryDetails) {
    for (let category of categoryDetails) {
        if (calculateSimilarity(category.value, description) === 100) {
            return category.category_id;
        }
    }
    return 0;
}

function getAmountClean(amount) {
    if (!amount || amount.trim() === "") return 0;

    let cleanAmount = amount.replace(/[^\d.]/g, "");
    const lastDot = cleanAmount.lastIndexOf(".");
    if (lastDot !== -1) {
        cleanAmount = cleanAmount.substring(0, lastDot).replace(/\./g, "") + cleanAmount.substring(lastDot);
    }

    return parseFloat(cleanAmount);
}

function getCleanTransactionDate(transactionDate) {
    const defaultDate = new Date(1970, 0, 1, 0, 0);

    if (!transactionDate || transactionDate.trim() === "") {
        return defaultDate;
    }

    transactionDate = transactionDate.trim();

    const formats = [
        { regex: /^(\d{2})\/(\d{2})\/(\d{4})$/, parser: ([d, m, y]) => new Date(y, m - 1, d) }, // dd/MM/yyyy
        { regex: /^(\d{2})\/(\d{2})\/(\d{4})$/, parser: ([m, d, y]) => new Date(y, m - 1, d) }, // MM/dd/yyyy
        { regex: /^(\d{4})-(\d{2})-(\d{2})$/, parser: ([y, m, d]) => new Date(y, m - 1, d) },    // yyyy-MM-dd
        { regex: /^(\d{2})-(\d{2})-(\d{4})$/, parser: ([d, m, y]) => new Date(y, m - 1, d) },    // dd-MM-yyyy
        { regex: /^(\d{2}) ([A-Za-z]{3}) (\d{4})$/, parser: ([d, mon, y]) => new Date(`${d} ${mon} ${y}`) }, // dd MMM yyyy
        { regex: /^([A-Za-z]{3}) (\d{2}), (\d{4})$/, parser: ([mon, d, y]) => new Date(`${mon} ${d} ${y}`) }, // MMM dd, yyyy
        { regex: /^(\d{2}) de ([A-Za-z]+) de (\d{4})$/, parser: ([d, mon, y]) => new Date(`${d} ${mon} ${y}`) } // dd de MMMM de yyyy
    ];

    for (let fmt of formats) {
        const match = transactionDate.match(fmt.regex);
        if (match) {
            try {
                const date = fmt.parser(match.slice(1));
                if (!isNaN(date.getTime())) {
                    return date; 
                }
            } catch (err) {
                continue;
            }
        }
    }

    return defaultDate; 
}

async function cleanLegacyApi() {
    try {
        const xmlDoc = await getLegacyApi();
        const transactions = Array.from(xmlDoc.getElementsByTagName("transaction"));

        const savePromises = transactions.map(t => saveTransaction(t));

        await Promise.all(savePromises);

        alert("Load Successfully");
        loadTransactions();

    } catch (err) {
        console.error("Error al procesar transacciones:", err);
        alert("Ocurrió un error al cargar las transacciones.");
    }
}

async function saveTransaction(transaction){
    const payload = {
        merchant_id: getMerchantId(transaction.getElementsByTagName("description")[0].textContent, state.merchants),
        category_id: getCategoryId(transaction.getElementsByTagName("description")[0].textContent, state.categoryDetails),
        transaction_reference: transaction.getElementsByTagName("txn_id")[0].textContent,
        description: transaction.getElementsByTagName("description")[0].textContent,
        amount: getAmountClean(transaction.getElementsByTagName("amount")[0].textContent),
        currency: transaction.getElementsByTagName("currency")[0].textContent,
        transaction_date: getCleanTransactionDate(transaction.getElementsByTagName("date")[0].textContent),
    };

    return await createTransaction(payload);
}

function filterTransactions() {
    const merchantId = document.getElementById("merchantSelect").value;
    console.log("merchantId " + merchantId);
    const categoryId = document.getElementById("categorySelect").value;
    console.log("categoryId " + categoryId);

    // Filtramos usando estado global de transacciones
    const filtered = state.transactions.filter(transaction => {
        const matchMerchant = !merchantId || transaction.merchant_id == merchantId;
        const matchCategory = !categoryId || transaction.category_id == categoryId;
        return matchMerchant && matchCategory;
    });

    renderTransactionTable(filtered); // Renderizamos solo los filtrados
}
