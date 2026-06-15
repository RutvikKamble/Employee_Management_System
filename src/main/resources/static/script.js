const API_URL = "http://localhost:8080/api/employees";

let selectedEmployeeId = null;
let selectedRow = null;
let isUpdateMode = false;

// For searching
let employeeData = [];

// For Pagination
let allEmployees = [];
let filteredEmployees = [];

let currentPage = 1;
let rowsPerPage = 10;


function renderTable() {

     console.log("Current Page:", currentPage);
     console.log("Total Filtered Data:", filteredEmployees.length);
     console.log("Rendering Table with:", filteredEmployees);

     const tbody = document.querySelector("#employeeTableBody");
     tbody.innerHTML = "";

     const totalPages = Math.ceil(filteredEmployees.length / rowsPerPage);

     // Fix page overflow
     if (currentPage > totalPages) {
         currentPage = totalPages || 1;
     }

     // HANDLE EMPTY DATA
     if (filteredEmployees.length === 0) {
         tbody.innerHTML = `<tr><td colspan="12">No Data Found</td></tr>`;
         setupPagination();
         return;
     }

     const startIndex = (currentPage - 1) * rowsPerPage;
     const endIndex = startIndex + rowsPerPage;

     const paginatedData = filteredEmployees.slice(startIndex, endIndex);

     paginatedData.forEach((emp, index) => {

         const rowElement = document.createElement("tr");

         rowElement.innerHTML = `
             <td>${startIndex + index + 1}</td>
             <td>${emp.employeeName || ""}</td>
             <td>${emp.designation || ""}</td>
             <td>${emp.joiningDate || ""}</td>
             <td>${emp.salary || ""}</td>
             <td>${emp.address || ""}</td>
             <td>${emp.mobileNo || ""}</td>
             <td>${emp.gender || ""}</td>
             <td>${emp.city || ""}</td>
             <td>${emp.state || ""}</td>
             <td>${emp.country || ""}</td>
             <td>${emp.employeeType || ""}</td>
         `;

         // Keep selection
         if (emp.id === selectedEmployeeId) {
             rowElement.classList.add("selected-row");
             selectedRow = rowElement;
         }

         rowElement.addEventListener("click", () => {

             document.querySelectorAll("#employeeTableBody tr")
                 .forEach(r => r.classList.remove("selected-row"));

             selectedRow = rowElement;
             selectedEmployeeId = emp.id;

             rowElement.classList.add("selected-row");

             document.getElementById("updateBtn").disabled = false;
             document.getElementById("deleteBtn").disabled = false;
         });

         tbody.appendChild(rowElement);
     });

     // Disable buttons if nothing selected
     if (!selectedEmployeeId) {
         document.getElementById("updateBtn").disabled = true;
         document.getElementById("deleteBtn").disabled = true;
     }

     setupPagination();
 }


function toggleForm() {
    const modal = document.getElementById("formModal");
    modal.style.display = modal.style.display === "block" ? "none" : "block";
}


async function loadEmployees() {
    try {
        selectedEmployeeId = null;
        selectedRow = null;

        const res = await fetch(API_URL);

        const data = await res.json();

        console.log("API DATA:", data);

        // Safe fallback instead of throwing error
        if (!Array.isArray(data)) {
            console.warn("Invalid data format, using empty array");
            allEmployees = [];
            employeeData = [];
            filteredEmployees = [];
        } else {
            allEmployees = [...data];
            employeeData = [...data];
            filteredEmployees = [...data];
        }

        currentPage = 1;

        renderTable();

    } catch (err) {
        console.error("ERROR:", err);

        allEmployees = [];
        employeeData = [];
        filteredEmployees = [];

        renderTable();
    }

    document.getElementById("updateBtn").disabled = true;
    document.getElementById("deleteBtn").disabled = true;
}


function deleteEmployee(id) {
    fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    })
    .then(() => loadEmployees());
}


document.getElementById("employeeForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const employee = {
        employeeName: document.getElementById("employeeName").value,
        designation: document.getElementById("designation").value,
        joiningDate: document.getElementById("joiningDate").value,
        salary: parseFloat(document.getElementById("salary").value),
        address: document.getElementById("address").value,
        mobileNo: document.getElementById("mobileNo").value,
        gender: document.getElementById("gender").value,
        city: document.getElementById("city").value,
        state: document.getElementById("state").value,
        country: document.getElementById("country").value,
        employeeType: document.getElementById("employeeType").value
    };

    try {
        let res;

        if (isUpdateMode) {
            // UPDATE API
            res = await fetch(`${API_URL}/${selectedEmployeeId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(employee)
            });

        } else {
            // ADD API
            res = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(employee)
            });
        }

        if (!res.ok) {
            throw new Error("Operation failed");
        }

        alert(isUpdateMode ? "Employee Updated" : "Employee Added");

        // Reset
        isUpdateMode = false;
        selectedEmployeeId = null;
        selectedRow = null;

        document.getElementById("employeeForm").reset();
        toggleForm();
        loadEmployees();

    } catch (err) {
        alert("Error: " + err.message);
    }
});


document.getElementById("updateBtn").addEventListener("click", () => {

    const employee = filteredEmployees.find(
        emp => emp.id === selectedEmployeeId
    );

    if (!employee) {
        alert("Employee not found");
        return;
    }

    document.getElementById("employeeName").value = employee.employeeName || "";
    document.getElementById("designation").value = employee.designation || "";
    document.getElementById("joiningDate").value = employee.joiningDate || "";
    document.getElementById("salary").value = employee.salary || "";
    document.getElementById("address").value = employee.address || "";
    document.getElementById("mobileNo").value = employee.mobileNo || "";
    document.getElementById("gender").value = employee.gender || "";
    document.getElementById("city").value = employee.city || "";
    document.getElementById("state").value = employee.state || "";
    document.getElementById("country").value = employee.country || "";
    document.getElementById("employeeType").value = employee.employeeType || "";

    isUpdateMode = true;
    toggleForm();
});


document.getElementById("deleteBtn").addEventListener("click", async () => {
    if (!selectedEmployeeId) {
        alert("Please select a row first");
        return;
    }

    const confirmDelete = confirm("Are you sure? Do you want to delete this employee DATA?");

    if (!confirmDelete) return;

    try {
        const res = await fetch(`${API_URL}/${selectedEmployeeId}`, {
            method: "DELETE"
        });

        if (!res.ok) {
            throw new Error("Delete failed");
        }

        alert("Employee Deleted");

        currentPage = 1;
        selectedRow = null;
        selectedEmployeeId = null;

        document.getElementById("updateBtn").disabled = true;
        document.getElementById("deleteBtn").disabled = true;

        loadEmployees();

    } catch (err) {
        alert("Error: " + err.message);
    }
});


document.addEventListener("DOMContentLoaded", loadEmployees);


function sortEmployees() {

    selectedEmployeeId = null;
    selectedRow = null;

    const sortValue = document.getElementById("sortOption").value;

    let sortedData = [...filteredEmployees];

    // Sort By Name
    if (sortValue === "name") {
        sortedData.sort((a, b) =>
            (a.employeeName || "")
                .localeCompare(b.employeeName || "")
        );
    }

    // Sort By Date
    else if (sortValue === "date") {
        sortedData.sort((a, b) => {
            const dateA = a.joiningDate ? new Date(a.joiningDate) : new Date(0);
            const dateB = b.joiningDate ? new Date(b.joiningDate) : new Date(0);
            return dateA - dateB;
        });
    }

    // Sort By Salary
    else if (sortValue === "salary") {
        sortedData.sort((a, b) =>
            (Number(a.salary) || 0) - (Number(b.salary) || 0)
        );
    }

    filteredEmployees = sortedData;

    currentPage = 1;

    renderTable();
}


function searchEmployees() {

    selectedEmployeeId = null;
    selectedRow = null;

    const searchText = document
        .getElementById("searchInput")
        .value
        .toLowerCase()
        .trim();

    // If empty → reset data
    if (searchText === "") {
        filteredEmployees = [...allEmployees];
        currentPage = 1;
        renderTable();
        return;
    }

    filteredEmployees = allEmployees.filter(emp => {

        return (
            String(emp.employeeName || "").toLowerCase().includes(searchText) ||
            String(emp.designation || "").toLowerCase().includes(searchText) ||
            String(emp.address || "").toLowerCase().includes(searchText) ||
            String(emp.gender || "").toLowerCase().includes(searchText) ||
            String(emp.city || "").toLowerCase().includes(searchText) ||
            String(emp.state || "").toLowerCase().includes(searchText) ||
            String(emp.employeeType || "").toLowerCase().includes(searchText)
        );
    });

    currentPage = 1;

    renderTable();
}


function setupPagination() {

    const pagination = document.getElementById("pagination");
    pagination.innerHTML = "";

    const totalPages = Math.ceil(filteredEmployees.length / rowsPerPage);

    // ALWAYS SHOW EVEN IF EMPTY
    if (totalPages === 0) {
        pagination.innerHTML = "<span>No Pages</span>";
        return;
    }

    // PREVIOUS
    const prev = document.createElement("button");
    prev.innerText = "<< Previous";
    prev.className = "prev-btn";
    prev.disabled = currentPage === 1;
    pagination.appendChild(prev);

    // PAGE NUMBERS
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.innerText = i;
        btn.className = "page-btn";
        btn.dataset.page = i;

        if (i === currentPage) {
            btn.style.fontWeight = "bold";
            btn.style.backgroundColor = "#007bff";
            btn.style.color = "white";
        }

        pagination.appendChild(btn);
    }

    // NEXT
    const next = document.createElement("button");
    next.innerText = "Next >>";
    next.className = "next-btn";
    next.disabled = currentPage === totalPages;
    pagination.appendChild(next);

    // EVENT DELEGATION - Single listener for all buttons
    pagination.removeEventListener("click", handlePaginationClick);
    pagination.addEventListener("click", handlePaginationClick);
}


function handlePaginationClick(e) {
    const btn = e.target;
    const totalPages = Math.ceil(filteredEmployees.length / rowsPerPage);

    if (btn.classList.contains("prev-btn")) {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }
    else if (btn.classList.contains("next-btn")) {
        if (currentPage < totalPages) {
            currentPage++;
            renderTable();
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }
    else if (btn.classList.contains("page-btn")) {
        const pageNum = parseInt(btn.dataset.page);
        if (pageNum !== currentPage) {
            currentPage = pageNum;
            renderTable();
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }
}