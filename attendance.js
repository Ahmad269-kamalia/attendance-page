const subjects = [
    "Programming",
    "Mathematics",
    "Physics",
    "English",
    "Database Systems"
];

const attendanceData = window.SMS_ATTENDANCE_DATA || [
    {date:"2026-12-01",subject:"Programming",status:"Present",remarks:"-"},
    {date:"2026-12-01",subject:"Mathematics",status:"Present",remarks:"-"},
    {date:"2026-12-02",subject:"Physics",status:"Present",remarks:"-"},
    {date:"2026-12-02",subject:"English",status:"Present",remarks:"-"},
    {date:"2026-12-03",subject:"Programming",status:"Absent",remarks:"-"},
    {date:"2026-12-03",subject:"Database Systems",status:"Present",remarks:"-"},
    {date:"2026-12-04",subject:"Mathematics",status:"Present",remarks:"-"},
    {date:"2026-12-04",subject:"Physics",status:"Late",remarks:"5 minutes late"},
    {date:"2026-12-05",subject:"English",status:"Present",remarks:"-"},
    {date:"2026-12-05",subject:"Database Systems",status:"Present",remarks:"-"}
];

const holidays = [];

const student = window.SMS_STUDENT || {
    name: "Student Name",
    className: "Class Information"
};

let currentDate = new Date();
let selectedSubject = "all";

const $ = id => document.getElementById(id);

function initializeStudent() {
    $("studentName").textContent = student.name;
    $("welcomeName").textContent = student.name;
    $("studentClass").textContent = student.className;
    $("topClass").textContent = student.className;
}

function getFilteredRecords(subject = selectedSubject) {
    return attendanceData.filter(record => {
        const recordDate = new Date(record.date + "T00:00:00");

        return (
            recordDate.getMonth() === currentDate.getMonth() &&
            recordDate.getFullYear() === currentDate.getFullYear() &&
            (subject === "all" || record.subject === subject)
        );
    });
}

function getCounts(records) {
    const present = records.filter(r => r.status === "Present").length;
    const absent = records.filter(r => r.status === "Absent").length;
    const late = records.filter(r => r.status === "Late").length;
    const total = present + absent + late;
    const rate = total ? Math.round(((present + late) / total) * 1000) / 10 : 0;

    return {present, absent, late, total, rate};
}

function updateStatistics() {
    const records = getFilteredRecords();
    const counts = getCounts(records);

    $("presentCount").textContent = counts.present;
    $("absentCount").textContent = counts.absent;
    $("lateCount").textContent = counts.late;
    $("attendanceRate").textContent = counts.rate + "%";

    $("analysisPresent").textContent = counts.present;
    $("analysisAbsent").textContent = counts.absent;
    $("analysisLate").textContent = counts.late;
    $("totalClasses").textContent = counts.total;

    $("donutRate").textContent = counts.rate + "%";

    const presentAngle = counts.total ? counts.present / counts.total * 360 : 0;
    const absentAngle = counts.total ? counts.absent / counts.total * 360 : 0;
    const lateAngle = counts.total ? counts.late / counts.total * 360 : 0;

    $("attendanceDonut").style.background =
        `conic-gradient(
            #10b88a 0deg ${presentAngle}deg,
            #ed4449 ${presentAngle}deg ${presentAngle + absentAngle}deg,
            #ff9d26 ${presentAngle + absentAngle}deg ${presentAngle + absentAngle + lateAngle}deg,
            #e9eff8 ${presentAngle + absentAngle + lateAngle}deg 360deg
        )`;

    if (counts.total === 0) {
        $("performanceTitle").textContent = "No Records Yet";
        $("performanceText").textContent = "Attendance data is not available for this period.";
    } else if (counts.rate >= 90) {
        $("performanceTitle").textContent = "Great Performance!";
        $("performanceText").textContent = "Your attendance is excellent.";
    } else if (counts.rate >= 75) {
        $("performanceTitle").textContent = "Good Progress!";
        $("performanceText").textContent = "Keep improving your attendance.";
    } else {
        $("performanceTitle").textContent = "Attendance Alert";
        $("performanceText").textContent = "Your attendance needs improvement.";
    }

    if (counts.total && counts.rate < 75) {
        $("warningBox").style.display = "flex";
        $("warningText").textContent = "Your attendance is below 75%. Please improve your attendance.";
    } else {
        $("warningBox").style.display = "none";
    }
}

function createSubjectFilters() {
    const subjectFilter = $("subjectFilter");
    const recordFilter = $("recordFilter");

    subjects.forEach(subject => {
        subjectFilter.add(new Option(subject, subject));
        recordFilter.add(new Option(subject, subject));
    });

    $("subjectTabs").innerHTML = `
        <button class="subject-tab active" data-subject="all">All Subjects</button>
        ${subjects.map(subject =>
            `<button class="subject-tab" data-subject="${subject}">${subject}</button>`
        ).join("")}
    `;

    $("subjectTabs").addEventListener("click", event => {
        const button = event.target.closest(".subject-tab");
        if (!button) return;

        selectedSubject = button.dataset.subject;

        subjectFilter.value = selectedSubject;
        recordFilter.value = selectedSubject;

        document.querySelectorAll(".subject-tab").forEach(tab => {
            tab.classList.toggle("active", tab === button);
        });

        renderPage();
    });
}

function renderRecords() {
    const selected = $("recordFilter").value;

    const records = getFilteredRecords(selected).sort((a, b) =>
        b.date.localeCompare(a.date)
    );

    if (!records.length) {
        $("attendanceTable").innerHTML = `
            <tr><td colspan="4" class="empty-state">
                No attendance records found for this month.
            </td></tr>`;
        return;
    }

    $("attendanceTable").innerHTML = records.map(record => {
        const formattedDate = new Date(record.date + "T00:00:00")
            .toLocaleDateString("en-US", {
                month:"short",
                day:"2-digit",
                year:"numeric"
            });

        const statusClass = record.status.toLowerCase();

        return `
            <tr>
                <td>${formattedDate}</td>
                <td>${record.subject}</td>
                <td><span class="status ${statusClass}">${record.status}</span></td>
                <td>${record.remarks || "-"}</td>
            </tr>
        `;
    }).join("");
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const previousMonthDays = new Date(year, month, 0).getDate();

    const monthName = currentDate.toLocaleDateString("en-US", {
        month:"long",
        year:"numeric"
    });

    $("calendarMonth").textContent = monthName;
    $("topMonth").textContent = monthName;

    let html = `
        <div class="day-name">Sun</div>
        <div class="day-name">Mon</div>
        <div class="day-name">Tue</div>
        <div class="day-name">Wed</div>
        <div class="day-name">Thu</div>
        <div class="day-name">Fri</div>
        <div class="day-name">Sat</div>
    `;

    const records = getFilteredRecords("all");

    for (let i = 0; i < firstDay; i++) {
        const day = previousMonthDays - firstDay + i + 1;
        html += `<div class="calendar-day other-month">${day}</div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${year}-${String(month + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;

        const dayRecords = records.filter(record => record.date === dateKey);

        let status = "";

        if (dayRecords.some(r => r.status === "Absent")) {
            status = "absent";
        } else if (dayRecords.some(r => r.status === "Late")) {
            status = "late";
        } else if (dayRecords.some(r => r.status === "Present")) {
            status = "present";
        }

        if (holidays.includes(dateKey)) {
            status = "holiday";
        }

        const today = new Date();
        const isToday =
            today.getDate() === day &&
            today.getMonth() === month &&
            today.getFullYear() === year;

        html += `
            <div class="calendar-day ${status} ${isToday ? "today" : ""}"
                title="${status || "No record"}">
                ${String(day).padStart(2,"0")}
            </div>
        `;
    }

    const remaining = (7 - ((firstDay + daysInMonth) % 7)) % 7;

    for (let day = 1; day <= remaining; day++) {
        html += `<div class="calendar-day other-month">${String(day).padStart(2,"0")}</div>`;
    }

    $("calendar").innerHTML = html;
}

function renderSubjectSummary() {
    const summary = subjects.map(subject => {
        const records = getFilteredRecords(subject);
        const counts = getCounts(records);

        return {subject, rate:counts.rate, total:counts.total};
    });

    $("subjectSummary").innerHTML = summary.map(item => `
        <div class="summary-item">
            <div class="summary-top">
                <span>${item.subject}</span>
                <span>${item.total ? item.rate + "%" : "No data"}</span>
            </div>
            <div class="progress-track">
                <div class="progress-fill" style="width:${item.rate}%"></div>
            </div>
        </div>
    `).join("");
}

function renderPage() {
    updateStatistics();
    renderRecords();
    renderCalendar();
    renderSubjectSummary();
}

$("subjectFilter").addEventListener("change", event => {
    selectedSubject = event.target.value;
    $("recordFilter").value = selectedSubject;

    document.querySelectorAll(".subject-tab").forEach(tab => {
        tab.classList.toggle("active", tab.dataset.subject === selectedSubject);
    });

    renderPage();
});

$("recordFilter").addEventListener("change", event => {
    renderRecords();
});

$("prevMonth").addEventListener("click", () => {
    currentDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1
    );
    renderPage();
});

$("nextMonth").addEventListener("click", () => {
    currentDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        1
    );
    renderPage();
});

$("menuBtn").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
});

$("logoutBtn").addEventListener("click", event => {
    event.preventDefault();
    window.location.href = "login.html";
});

initializeStudent();
createSubjectFilters();
renderPage();
