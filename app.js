/* =============================================
   PROFESSIONAL EXPENSE TRACKER - JAVASCRIPT
   ============================================= */

class Expense {
    constructor(person, category, name, units, rate) {
        this.person = person;
        this.category = category;
        this.name = name;
        this.units = units;
        this.rate = rate;
        this.id = Date.now();
    }
    
    getTotal() {
        return (this.units * this.rate).toFixed(2);
    }
}

class ExpenseManager {
    constructor() {
        this.expenses = [];
    }

    add(expense) {
        this.expenses.push(expense);
        this.saveToLocalStorage();
    }

    remove(id) {
        this.expenses = this.expenses.filter(e => e.id !== id);
        this.saveToLocalStorage();
    }

    getAll() {
        return this.expenses;
    }

    getTotal() {
        return this.expenses.reduce((sum, e) => sum + parseFloat(e.getTotal()), 0).toFixed(2);
    }

    getAverage() {
        if (this.expenses.length === 0) return 0;
        return (this.getTotal() / this.expenses.length).toFixed(2);
    }

    getMax() {
        if (this.expenses.length === 0) return 0;
        return Math.max(...this.expenses.map(e => parseFloat(e.getTotal()))).toFixed(2);
    }

    saveToLocalStorage() {
        localStorage.setItem('expensesData', JSON.stringify(this.expenses));
    }

    loadFromLocalStorage() {
        const data = localStorage.getItem('expensesData');
        if (data) {
            const parsed = JSON.parse(data);
            this.expenses = parsed.map(e => new Expense(e.person, e.category, e.name, e.units, e.rate));
        }
    }

    clear() {
        this.expenses = [];
        this.saveToLocalStorage();
    }
}

const manager = new ExpenseManager();
let currentDomain = "";
let currentPerson = "";

// DOMAIN DATA WITH PERSON-SPECIFIC EXPENSES
const domainData = {
    education: {
        icon: "🎓",
        name: "Education",
        persons: {
            student: {
                icon: "👨‍🎓",
                label: "Student",
                color: "#3498db",
                categories: ["Tuition Fee", "Books & Stationery", "Uniforms", "Transport", "Exam Fees", "Hostel Fees"]
            },
            teacher: {
                icon: "👨‍🏫",
                label: "Teacher",
                color: "#2ecc71",
                categories: ["Monthly Salary", "Incentives", "Training", "Materials", "Travel Allowance", "Medical"]
            },
            institution: {
                icon: "🏫",
                label: "Institution",
                color: "#9b59b6",
                categories: ["Building Maintenance", "Utilities", "Staff Salaries", "Sports Equipment", "Lab Equipment", "Furniture"]
            }
        }
    },
    healthcare: {
        icon: "🏥",
        name: "Healthcare",
        persons: {
            doctor: {
                icon: "👨‍⚕️",
                label: "Doctor",
                color: "#e74c3c",
                categories: ["Consultation Fees", "Surgery Charges", "Medical Checkup", "Medicines", "Equipment", "Clinic Maintenance"]
            },
            patient: {
                icon: "🤒",
                label: "Patient",
                color: "#f39c12",
                categories: ["Treatment Cost", "Medicines", "Hospital Bed", "Surgery", "Diagnostic Tests", "Consultations"]
            },
            equipment: {
                icon: "🔬",
                label: "Equipment",
                color: "#1abc9c",
                categories: ["Equipment Purchase", "Maintenance", "Calibration", "Software License", "Parts", "Installation"]
            }
        }
    },
    construction: {
        icon: "🏗️",
        name: "Construction",
        persons: {
            labor: {
                icon: "👷",
                label: "Labor",
                color: "#d35400",
                categories: ["Daily Wages", "Overtime Pay", "Skill Allowance", "Safety Equipment", "Accommodation", "Meal Allowance"]
            },
            materials: {
                icon: "🏢",
                label: "Materials",
                color: "#34495e",
                categories: ["Cement", "Steel & Iron", "Bricks & Blocks", "Sand & Gravel", "Pipes", "Paint & Chemicals"]
            },
            machinery: {
                icon: "🚜",
                label: "Machinery",
                color: "#16a085",
                categories: ["Equipment Rental", "Fuel", "Maintenance", "Operator Wages", "Spare Parts", "Insurance"]
            }
        }
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    manager.loadFromLocalStorage();
});

/* =============================================
   NAVIGATION FUNCTIONS
   ============================================= */

function openDomain(domain) {
    currentDomain = domain;
    const domainInfo = domainData[domain];
    
    document.getElementById('domainPage').classList.add('hidden');
    document.getElementById('expensePanel').classList.remove('hidden');
    
    document.getElementById('panelTitle').textContent = `${domainInfo.icon} ${domainInfo.name} Expense Management`;
    
    // Create person buttons
    const personButtons = document.getElementById('personButtons');
    personButtons.innerHTML = '';
    Object.keys(domainInfo.persons).forEach(personKey => {
        const person = domainInfo.persons[personKey];
        const btn = document.createElement('button');
        btn.className = 'person-btn';
        btn.style.backgroundColor = person.color;
        btn.textContent = `${person.icon} ${person.label}`;
        btn.dataset.personKey = personKey;
        btn.addEventListener('click', (e) => selectPerson(personKey, e.currentTarget));
        personButtons.appendChild(btn);
    });

    // Select first person by default
    const firstPersonKey = Object.keys(domainInfo.persons)[0];
    const firstBtn = personButtons.querySelector('button[data-person-key="' + firstPersonKey + '"]');
    if (firstBtn) {
        selectPerson(firstPersonKey, firstBtn);
    }
}

function selectPerson(person, btnElem) {
    currentPerson = person;
    const domainInfo = domainData[currentDomain];
    const personInfo = domainInfo.persons[person];
    
    // Update active button
    document.querySelectorAll('.person-btn').forEach(btn => {
        btn.style.opacity = '0.6';
    });
    let activeBtn = btnElem;
    if (!activeBtn) {
        activeBtn = document.querySelector(`.person-btn[data-person-key="${person}"]`);
    }
    if (activeBtn) activeBtn.style.opacity = '1';
    
    // Update categories
    const typeSelect = document.getElementById('expenseType');
    typeSelect.innerHTML = '';
    personInfo.categories.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        typeSelect.appendChild(opt);
    });
    
    clearForm();
}

function goBack() {
    document.getElementById('expensePanel').classList.add('hidden');
    document.getElementById('domainPage').classList.remove('hidden');
    manager.clear();
}

/* =============================================
   EXPENSE MANAGEMENT
   ============================================= */

function addExpense() {
    const category = document.getElementById('expenseType').value;
    const name = document.getElementById('name').value.trim();
    const units = parseFloat(document.getElementById('units').value);
    const rate = parseFloat(document.getElementById('rate').value);

    if (!name || isNaN(units) || isNaN(rate) || units <= 0 || rate <= 0) {
        alert('❌ Please fill all fields with valid numbers greater than 0');
        return;
    }

    const expense = new Expense(currentPerson, category, name, units, rate);
    manager.add(expense);

    clearForm();
    renderTable();
    updateStats();
    alert('✅ Expense added successfully!');
}

function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        manager.remove(id);
        renderTable();
        updateStats();
    }
}

/* =============================================
   UI RENDERING
   ============================================= */

function renderTable() {
    const tableBody = document.getElementById('tableBody');
    const noDataMsg = document.getElementById('noDataMsg');
    const expenses = manager.getAll();

    if (expenses.length === 0) {
        tableBody.innerHTML = '';
        noDataMsg.style.display = 'block';
        return;
    }

    noDataMsg.style.display = 'none';
    tableBody.innerHTML = expenses.map((exp, index) => {
        const personInfo = domainData[currentDomain].persons[exp.person];
        return `
            <tr>
                <td>${index + 1}</td>
                <td><span class="person-badge" style="background: ${personInfo.color};">${personInfo.icon} ${personInfo.label}</span></td>
                <td>${exp.category}</td>
                <td>${exp.name}</td>
                <td>${exp.units}</td>
                <td>$${parseFloat(exp.rate).toFixed(2)}</td>
                <td><strong style="color: #667eea;">$${exp.getTotal()}</strong></td>
                <td><button class="delete-btn" onclick="deleteExpense(${exp.id})">Delete</button></td>
            </tr>
        `;
    }).join('');
}

function updateStats() {
    const total = manager.getTotal();
    const average = manager.getAverage();
    const max = manager.getMax();
    const count = manager.getAll().length;

    document.getElementById('itemCount').textContent = count;
    document.getElementById('totalAmount').textContent = '$' + total;
    document.getElementById('finalTotal').textContent = '$' + total;
    document.getElementById('avgCost').textContent = '$' + average;
    document.getElementById('maxCost').textContent = '$' + max;
    document.getElementById('summaryItems').textContent = count;
}

function clearForm() {
    document.getElementById('name').value = '';
    document.getElementById('units').value = '';
    document.getElementById('rate').value = '';
}

/* =============================================
   DATA OPERATIONS
   ============================================= */

function exportData() {
    const expenses = manager.getAll();
    if (expenses.length === 0) {
        alert('❌ No data to export!');
        return;
    }

    let csv = 'Person,Category,Description,Quantity,Rate,Total\n';
    expenses.forEach(exp => {
        csv += `"${exp.person}","${exp.category}","${exp.name}",${exp.units},${exp.rate},${exp.getTotal()}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    alert('✅ Data exported successfully!');
}

function printData() {
    const expenses = manager.getAll();
    if (expenses.length === 0) {
        alert('❌ No data to print!');
        return;
    }

    let printContent = `<h1>Expense Report - ${domainData[currentDomain].name}</h1><p>Generated: ${new Date().toLocaleString()}</p><table border="1" style="width: 100%; border-collapse: collapse;"><thead><tr><th>Person</th><th>Category</th><th>Description</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead><tbody>`;
    expenses.forEach(exp => {
        printContent += `<tr><td>${exp.person}</td><td>${exp.category}</td><td>${exp.name}</td><td>${exp.units}</td><td>$${parseFloat(exp.rate).toFixed(2)}</td><td>$${exp.getTotal()}</td></tr>`;
    });
    printContent += `</tbody></table><h3>Total: $${manager.getTotal()}</h3>`;

    const newWindow = window.open('', '_blank');
    newWindow.document.write(printContent);
    newWindow.print();
}

function clearAllData() {
    if (confirm('⚠️ Are you sure? This cannot be undone.')) {
        manager.clear();
        renderTable();
        updateStats();
        alert('✅ All data cleared!');
    }
}
