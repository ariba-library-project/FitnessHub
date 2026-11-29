// ===============================
// FitnessHub - Connected JavaScript
// ===============================

let members = [];
let attendance = [];
let payments = [];


// ===============================
// API Helper
// ===============================

async function apiRequest(url, method = "GET", data = null) {

    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Something went wrong");
    }

    return result;
}


// ===============================
// Show Section
// ===============================

function showSection(sectionId) {
    const section = document.getElementById(sectionId);

    if (section) {
        section.scrollIntoView({ behavior: "smooth" });
    }
}


// ===============================
// Display Members
// ===============================

function displayMembers() {

    const memberGrid = document.getElementById("memberGrid");

    memberGrid.innerHTML = "";

    members.forEach(function(member) {

        const card = document.createElement("div");
        card.className = "member-card";

        const name = document.createElement("h3");
        name.textContent = member.name;

        const phone = document.createElement("p");
        phone.textContent = "Phone: " + member.phone;

        const email = document.createElement("p");
        email.textContent = "Email: " + member.email;

        const status = document.createElement("p");
        status.textContent = "Status: " + member.status;

        card.append(name, phone, email, status);
        memberGrid.appendChild(card);
    });

    searchMembers();
}


// ===============================
// Load Members
// ===============================

async function loadMembers() {

    try {
        members = await apiRequest("/api/members");
        displayMembers();
        updateDashboard();

    } catch (error) {
        console.error(error);
        alert("Unable to load members: " + error.message);
    }
}


// ===============================
// Add Member
// ===============================

async function addMember() {

    const name = document.getElementById("memberName").value.trim();
    const phone = document.getElementById("memberPhone").value.trim();
    const email = document.getElementById("memberEmail").value.trim();

    const message = document.getElementById("memberMessage");

    if (!name || !phone || !email) {
        message.textContent = "Please fill all member details.";
        message.style.color = "red";
        return;
    }

    try {

        const result = await apiRequest("/api/members", "POST", {
            name: name,
            phone: phone,
            email: email
        });

        message.textContent = result.message;
        message.style.color = "green";

        document.getElementById("memberName").value = "";
        document.getElementById("memberPhone").value = "";
        document.getElementById("memberEmail").value = "";

        await loadMembers();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}


// ===============================
// Search Members
// ===============================

function searchMembers() {

    const searchText = document
        .getElementById("searchMember")
        .value.toLowerCase();

    const cards = document.querySelectorAll(".member-card");

    cards.forEach(function(card) {

        const name = card.querySelector("h3").textContent.toLowerCase();

        card.style.display = name.includes(searchText) ? "block" : "none";
    });
}


// ===============================
// Select Membership Plan
// ===============================

function selectPlan(planName) {

    const message = document.getElementById("planMessage");

    message.textContent =
        "You selected the " + planName + " membership plan.";

    message.style.color = "green";
}


// ===============================
// Load Attendance History
// ===============================

async function loadAttendance() {

    try {

        attendance = await apiRequest("/api/attendance");

        displayAttendanceHistory();

    } catch (error) {
        console.error(error);
    }
}


// ===============================
// Mark Attendance
// ===============================

async function markAttendance() {

    const memberName = document
        .getElementById("attendanceMember")
        .value.trim();

    const message = document.getElementById("attendanceMessage");

    if (!memberName) {
        message.textContent = "Please enter member name.";
        message.style.color = "red";
        return;
    }

    try {

        const result = await apiRequest("/api/attendance", "POST", {
            member: memberName
        });

        message.textContent = result.message;
        message.style.color = "green";

        document.getElementById("attendanceMember").value = "";

        await loadAttendance();
        await updateDashboard();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}


// ===============================
// Display Attendance History
// ===============================

function displayAttendanceHistory() {

    const tableBody = document.getElementById("attendanceTableBody");

    tableBody.innerHTML = "";

    attendance.forEach(function(record) {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = record.member;

        const dateCell = document.createElement("td");
        dateCell.textContent = record.date;

        row.append(nameCell, dateCell);
        tableBody.appendChild(row);
    });
}


// ===============================
// Load Payment History
// ===============================

async function loadPayments() {

    try {

        payments = await apiRequest("/api/payments");

        displayPaymentHistory();

    } catch (error) {
        console.error(error);
    }
}


// ===============================
// Add Payment
// ===============================

async function addPayment() {

    const memberName = document
        .getElementById("paymentMember")
        .value.trim();

    const amount = document
        .getElementById("paymentAmount")
        .value;

    const message = document.getElementById("paymentMessage");

    if (!memberName || !amount || Number(amount) <= 0) {
        message.textContent = "Please enter valid member and payment details.";
        message.style.color = "red";
        return;
    }

    try {

        const result = await apiRequest("/api/payments", "POST", {
            member: memberName,
            amount: amount
        });

        message.textContent = result.message;
        message.style.color = "green";

        document.getElementById("paymentMember").value = "";
        document.getElementById("paymentAmount").value = "";

        await loadPayments();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}


// ===============================
// Display Payment History
// ===============================

function displayPaymentHistory() {

    const tableBody = document.getElementById("paymentTableBody");

    tableBody.innerHTML = "";

    payments.forEach(function(payment) {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = payment.member;

        const amountCell = document.createElement("td");
        amountCell.textContent = "₹" + payment.amount;

        const dateCell = document.createElement("td");
        dateCell.textContent = payment.date;

        row.append(nameCell, amountCell, dateCell);
        tableBody.appendChild(row);
    });
}


// ===============================
// Update Dashboard
// ===============================

async function updateDashboard() {

    try {

        const data = await apiRequest("/api/dashboard");

        document.getElementById("totalMembers").textContent =
            data.totalMembers;

        document.getElementById("activeMemberships").textContent =
            data.activeMemberships;

        document.getElementById("expiredMemberships").textContent =
            data.expiredMemberships;

        document.getElementById("todayAttendance").textContent =
            data.todayAttendance;

    } catch (error) {
        console.error(error);
    }
}


// ===============================
// Initial Loading
// ===============================

async function initializeApp() {

    await loadMembers();
    await loadAttendance();
    await loadPayments();
    await updateDashboard();

}

initializeApp();