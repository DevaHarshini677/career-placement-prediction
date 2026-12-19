
const API_BASE_URL = "https://career-placement-prediction.onrender.com";
let latestPredictionData = null;
let latestStudentData = null;
let latestModelInfo = null;

const numericFields = ["ssc_p", "hsc_p", "degree_p", "etest_p"];

const requiredFields = [
    "gender",
    "workex",
    "ssc_p",
    "school_board",
    "hsc_p",
    "intermediate_board",
    "hsc_s",
    "degree_name",
    "degree_specialization",
    "degree_p",
    "degree_t",
    "etest_p"
];

const degreeSpecializations = {
    "B.Tech / B.E.": [
        "Computer Science Engineering",
        "Information Technology",
        "Electronics and Communication Engineering",
        "Electrical and Electronics Engineering",
        "Mechanical Engineering",
        "Civil Engineering",
        "Artificial Intelligence and Machine Learning",
        "Data Science"
    ],
    "B.Sc": [
        "Computer Science",
        "Mathematics",
        "Physics",
        "Chemistry",
        "Statistics",
        "Data Science"
    ],
    "B.Com": [
        "General",
        "Computer Applications",
        "Accounting and Finance"
    ],
    "BBA": [
        "General",
        "Finance",
        "Marketing",
        "Human Resources"
    ],
    "BCA": [
        "Computer Applications",
        "Computer Science",
        "Data Science"
    ],
    "BA": [
        "Economics",
        "English",
        "Mathematics",
        "Political Science"
    ],
    "Other": [
        "Computer Science",
        "Information Technology",
        "Data Science",
        "Artificial Intelligence",
        "General",
        "Other"
    ]
};

const higherEducationSpecializations = {
    "M.Tech": [
        "Computer Science",
        "Data Science",
        "Artificial Intelligence",
        "Software Engineering"
    ],
    "M.E.": [
        "Computer Science",
        "Information Technology",
        "Electronics",
        "Mechanical Engineering"
    ],
    "M.Sc": [
        "Computer Science",
        "Data Science",
        "Mathematics",
        "Statistics",
        "Physics",
        "Chemistry"
    ],
    "MCA": [
        "Computer Applications",
        "Data Science",
        "Artificial Intelligence"
    ],
    "MBA": [
        "Finance",
        "Marketing",
        "Human Resources",
        "Business Analytics"
    ],
    "M.Com": [
        "Accounting and Finance",
        "General",
        "Banking"
    ],
    "MA": [
        "Economics",
        "English",
        "Political Science"
    ],
    "MS": [
        "Computer Science",
        "Data Science",
        "Information Technology"
    ],
    "PG Diploma": [
        "Data Science",
        "Artificial Intelligence",
        "Business Analytics",
        "Management"
    ],
    "Ph.D.": [
        "Computer Science",
        "Data Science",
        "Management",
        "Engineering"
    ],
    "Other": [
        "Computer Science",
        "Data Science",
        "Management",
        "Other"
    ]
};

function getField(name) {
    return document.querySelector(`[name="${name}"]`) ||
           document.getElementById(name);
}

function getValue(name) {
    const field = getField(name);

    if (!field || field.value === null) {
        return "";
    }

    return String(field.value).trim();
}

function setValue(name, value) {
    const field = getField(name);

    if (!field) {
        console.warn(`Field not found: ${name}`);
        return;
    }

    field.value = value;

    field.dispatchEvent(
        new Event("change", { bubbles: true })
    );
}

function showError(message) {
    const errorMessage = document.getElementById("errorMessage");
    const errorText = document.getElementById("errorText");

    if (errorMessage && errorText) {
        errorText.textContent = message;
        errorMessage.style.display = "block";

        errorMessage.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    } else {
        alert(message);
    }
}

function hideError() {
    const errorMessage = document.getElementById("errorMessage");

    if (errorMessage) {
        errorMessage.style.display = "none";
    }
}

function populateDropdown(selectElement, options, placeholder) {
    if (!selectElement) return;

    selectElement.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = placeholder;

    selectElement.appendChild(defaultOption);

    options.forEach(function (item) {
        const option = document.createElement("option");
        option.value = item;
        option.textContent = item;

        selectElement.appendChild(option);
    });

    selectElement.disabled = options.length === 0;
}

function updateDegreeSpecializations() {
    const degree = getField("degree_name");
    const specialization = getField("degree_specialization");

    if (!degree || !specialization) return;

    const selectedDegree = degree.value;
    const options = degreeSpecializations[selectedDegree] || [];

    populateDropdown(
        specialization,
        options,
        options.length
            ? "Select Degree Specialization"
            : "Select a degree first"
    );
}

function updateHigherEducationSpecializations() {
    const higherEducation = getField("higher_education");
    const specialization = getField("higher_education_specialization");

    if (!higherEducation || !specialization) return;

    const selected = higherEducation.value.trim();

    const noHigherEducationValues = [
        "",
        "none",
        "no higher studies",
        "not applicable"
    ];

    if (noHigherEducationValues.includes(selected.toLowerCase())) {
        specialization.innerHTML = "";

        const option = document.createElement("option");
        option.value = "";
        option.textContent = "Not applicable";

        specialization.appendChild(option);
        specialization.disabled = true;

        return;
    }

    const options = higherEducationSpecializations[selected] || [];

    populateDropdown(
        specialization,
        options,
        options.length
            ? "Select Higher Education Specialization"
            : "Select specialization"
    );
}

function validateForm() {
    hideError();

    for (const fieldName of requiredFields) {
        const value = getValue(fieldName);

        if (!value) {
            showError(
                `Please fill in the ${fieldName.replaceAll("_", " ")} field.`
            );

            const field = getField(fieldName);

            if (field) field.focus();

            return false;
        }
    }

    for (const fieldName of numericFields) {
        const rawValue = getValue(fieldName);
        const value = Number(rawValue);

        if (
            rawValue === "" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            showError(
                `${fieldName.replaceAll("_", " ")} must be a number between 0 and 100.`
            );

            const field = getField(fieldName);

            if (field) field.focus();

            return false;
        }
    }

    const gender = getValue("gender").toUpperCase();

    if (!["M", "F", "MALE", "FEMALE"].includes(gender)) {
        showError("Please select a valid gender.");
        return false;
    }

    const workex = getValue("workex");

    if (!["Yes", "No"].includes(workex)) {
        showError("Please select valid work experience.");
        return false;
    }

    return true;
}

function getFormData() {
    const fieldNames = [
        "full_name",
        "email",
        "gender",
        "workex",
        "ssc_p",
        "school_board",
        "hsc_p",
        "intermediate_board",
        "hsc_s",
        "degree_name",
        "degree_specialization",
        "degree_p",
        "degree_t",
        "etest_p",
        "higher_education",
        "higher_education_specialization"
    ];

    const payload = {};

    fieldNames.forEach(function (fieldName) {
        payload[fieldName] = getValue(fieldName);
    });

    numericFields.forEach(function (fieldName) {
        payload[fieldName] = Number(payload[fieldName]);
    });

    const gender = payload.gender.toUpperCase();

    payload.gender =
        gender === "MALE" ? "M" :
        gender === "FEMALE" ? "F" :
        gender;

    if (payload.degree_t === "Science & Technology") {
        payload.degree_t = "Sci&Tech";
    }

    if (payload.degree_t === "Commerce & Management") {
        payload.degree_t = "Comm&Mgmt";
    }

    if (payload.degree_t === "Others") {
        payload.degree_t = "Others";
    }

    if (!payload.full_name) {
        payload.full_name = "Anonymous Student";
    }

    return payload;
}

function setLoading(isLoading) {
    const button = document.getElementById("predictBtn");

    if (!button) return;

    button.disabled = isLoading;

    button.innerHTML = isLoading
        ? '<i class="fas fa-spinner fa-spin"></i> Predicting...'
        : '<i class="fas fa-chart-line"></i> Predict Placement';
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

function displayResults(data) {
    const resultsCard = document.getElementById("resultsCard");
    const resultBadge = document.getElementById("resultBadge");
    const confidenceValue = document.getElementById("confidenceValue");
    const confidenceFill = document.getElementById("confidenceFill");
    const confidenceLevel = document.getElementById("confidenceLevel");
    const recommendationBox = document.getElementById("recommendationBox");
    const inputSummary = document.getElementById("inputSummary");

    const probability = Number(
        data.placement_probability_percent ??
        (Number(data.probability_placed) * 100)
    );

    if (!Number.isFinite(probability)) {
        showError("The backend returned an invalid placement probability.");
        return;
    }

    if (resultsCard) {
        resultsCard.style.display = "block";
    }

    if (resultBadge) {
        resultBadge.textContent = data.prediction || "Prediction complete";

        resultBadge.className =
            data.prediction === "Placed"
                ? "badge badge-success"
                : "badge badge-danger";
    }

    if (confidenceValue) {
        confidenceValue.textContent = `${probability.toFixed(2)}%`;
    }

    if (confidenceFill) {
        const safeProbability = Math.max(
            0,
            Math.min(100, probability)
        );

        confidenceFill.style.width = `${safeProbability}%`;
    }

    if (confidenceLevel) {
        confidenceLevel.textContent =
            probability >= 75
                ? "High"
                : probability >= 50
                    ? "Moderate"
                    : "Low";
    }

    if (recommendationBox) {
        recommendationBox.textContent =
            data.prediction === "Placed"
                ? "Your profile shows a positive placement prediction. Continue improving your technical and communication skills."
                : "Your profile indicates that additional preparation may help. Focus on academic performance, technical skills, aptitude, and interview preparation.";
    }

    if (inputSummary) {
        inputSummary.innerHTML = `
            <p><strong>Name:</strong> ${escapeHTML(getValue("full_name") || "Anonymous Student")}</p>
            <p><strong>Degree:</strong> ${escapeHTML(getValue("degree_name"))}</p>
            <p><strong>Specialization:</strong> ${escapeHTML(getValue("degree_specialization"))}</p>
            <p><strong>10th Percentage:</strong> ${escapeHTML(getValue("ssc_p"))}%</p>
            <p><strong>Intermediate Percentage:</strong> ${escapeHTML(getValue("hsc_p"))}%</p>
            <p><strong>Degree Percentage:</strong> ${escapeHTML(getValue("degree_p"))}%</p>
        `;
    }

    if (resultsCard) {
        resultsCard.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    console.log("Prediction result:", data);
}

async function predictPlacement() {
    if (!validateForm()) return;

    const payload = getFormData();

    console.log("SUBMITTED FORM DATA:", payload);

    setLoading(true);
    hideError();

    const previousResultsCard = document.getElementById("resultsCard");

    if (previousResultsCard) {
        previousResultsCard.style.display = "none";
    }

    try {
        const response = await fetch(`${API_BASE_URL}/predict`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error ||
                data.message ||
                "Prediction failed. Check the backend."
            );
        }

        if (!data.prediction) {
            throw new Error("The backend did not return a prediction.");
        }

        latestPredictionData = data;
        latestStudentData = { ...payload };

        displayResults(data);

    } catch (error) {
        console.error("Prediction error:", error);

        if (error instanceof TypeError && error.message === "Failed to fetch") {
            showError(
                "Unable to connect to the prediction server. Please make sure the backend is running and try again."
            );
        } else {
            showError(
                error.message || "An unexpected error occurred. Please try again."
            );
        }

    } finally {
        setLoading(false);
    }
}

function loadExample() {
    const example = {
        full_name: "Example Student",
        email: "",
        gender: "M",
        workex: "No",
        ssc_p: "75",
        school_board: "State Board",
        hsc_p: "80",
        intermediate_board: "State Board",
        hsc_s: "Commerce",
        degree_name: "B.Tech / B.E.",
        degree_p: "70",
        degree_t: "Science & Technology",
        etest_p: "65",
        higher_education: "M.Tech"
    };

    Object.keys(example).forEach(function (fieldName) {
        setValue(fieldName, example[fieldName]);
    });

    updateDegreeSpecializations();

    setValue(
        "degree_specialization",
        "Computer Science Engineering"
    );

    updateHigherEducationSpecializations();

    setValue(
        "higher_education_specialization",
        "Data Science"
    );

    hideError();
}

function resetForm() {
    const form = document.getElementById("predictionForm");

    if (form) {
        form.reset();
    }

    updateDegreeSpecializations();
    updateHigherEducationSpecializations();

    const resultsCard = document.getElementById("resultsCard");

    if (resultsCard) {
        resultsCard.style.display = "none";
    }

    latestPredictionData = null;
    latestStudentData = null;

    hideError();
}

async function loadPredictionHistory() {
    const emailInput = document.getElementById("historyEmail");
    const loading = document.getElementById("historyLoading");
    const error = document.getElementById("historyError");
    const summary = document.getElementById("historySummary");
    const tableContainer = document.getElementById("historyTableContainer");
    const tableBody = document.getElementById("historyTableBody");
    const button = document.getElementById("historySearchBtn");

    const email = (emailInput?.value || "").trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailPattern.test(email)) {
        if (error) {
            error.textContent = "Enter a valid registered email address.";
            error.style.display = "block";
        }

        if (emailInput) emailInput.focus();

        return;
    }

    if (error) {
        error.textContent = "";
        error.style.display = "none";
    }

    if (summary) {
        summary.textContent = "";
        summary.style.display = "none";
    }

    if (tableBody) {
        tableBody.innerHTML = "";
    }

    if (tableContainer) {
        tableContainer.style.display = "none";
    }

    if (loading) {
        loading.style.display = "block";
    }

    if (button) {
        button.disabled = true;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/prediction-history`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Unable to load prediction history."
            );
        }

        const records = Array.isArray(data.predictions)
            ? data.predictions
            : [];

        if (summary) {
            summary.textContent =
                `Student ID: ${data.student_id} | Total predictions: ${data.total_records}`;

            summary.style.display = "block";
        }

        if (records.length === 0) {
            if (tableBody) {
                tableBody.innerHTML =
                    '<tr><td colspan="4">No prediction records found.</td></tr>';
            }

        } else if (tableBody) {
            tableBody.innerHTML = records.map(record => {
                const probability = Number(record.placement_probability);

                const probabilityText = Number.isFinite(probability)
                    ? `${probability.toFixed(2)}%`
                    : "N/A";

                const dateText = record.created_at
                    ? new Date(record.created_at).toLocaleString("en-IN")
                    : "N/A";

                return `<tr>
                    <td>${escapeHTML(record.prediction_id)}</td>
                    <td>${escapeHTML(probabilityText)}</td>
                    <td>
                        <span class="history-result ${record.prediction_result === "Placed" ? "placed" : "not-placed"}">
                            ${escapeHTML(record.prediction_result)}
                        </span>
                    </td>
                    <td>${escapeHTML(dateText)}</td>
                </tr>`;
            }).join("");
        }

        if (tableContainer) {
            tableContainer.style.display = "block";
        }

    } catch (exception) {
        console.error("Prediction history error:", exception);

        if (error) {
            error.textContent =
                exception.message ||
                "Unable to load prediction history. Check the backend connection.";

            error.style.display = "block";
        }

    } finally {
        if (loading) {
            loading.style.display = "none";
        }

        if (button) {
            button.disabled = false;
        }
    }
}

async function loadModelInfo() {
    try {
        const response = await fetch(`${API_BASE_URL}/model-info`);

        if (!response.ok) {
            throw new Error("Unable to load model information.");
        }

        const data = await response.json();

        latestModelInfo = data;

        const modelAccuracy = document.getElementById("modelAccuracy");
        const modelF1 = document.getElementById("modelF1");
        const datasetRecords = document.getElementById("datasetRecords");
        const placementRate = document.getElementById("placementRate");

        const accuracy = Number(data.test_metrics?.accuracy);
        const f1Score = Number(data.test_metrics?.f1_score);
        const totalStudents = Number(data.total_students);
        const rate = Number(data.placement_rate);

        if (modelAccuracy && Number.isFinite(accuracy)) {
            modelAccuracy.textContent =
                `${(accuracy * 100).toFixed(2)}%`;
        }

        if (modelF1 && Number.isFinite(f1Score)) {
            modelF1.textContent =
                `${(f1Score * 100).toFixed(2)}%`;
        }

        if (datasetRecords && Number.isFinite(totalStudents)) {
            datasetRecords.textContent =
                totalStudents.toLocaleString("en-IN");
        }

        if (placementRate && Number.isFinite(rate)) {
            placementRate.textContent =
                `${rate.toFixed(2)}%`;
        }

        console.log("Model information loaded:", data);

    } catch (error) {
        console.error("Model information error:", error);
    }
}

function downloadReport() {
    if (!latestPredictionData || !latestStudentData) {
        showError("Please complete a placement prediction before downloading the report.");
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        showError("PDF library could not be loaded. Check your internet connection and refresh the page.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    const student = latestStudentData;
    const result = latestPredictionData;
    const model = latestModelInfo || {};

    const probability = Number(
        result.placement_probability_percent ??
        (Number(result.probability_placed) * 100)
    );

    const predictionDate = new Date().toLocaleString("en-IN");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const left = 18;
    const right = pageWidth - 18;

    let y = 20;

    function checkPageSpace(requiredSpace = 10) {
        if (y + requiredSpace > pageHeight - 18) {
            pdf.addPage();
            y = 20;
        }
    }

    function addHeading(text) {
        checkPageSpace(16);

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(13);
        pdf.text(text, left, y);

        y += 9;
    }

    function addRow(label, value) {
        const textValue = String(value ?? "Not provided");

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);

        const valueLines = pdf.splitTextToSize(
            textValue,
            pageWidth - 75
        );

        checkPageSpace(valueLines.length * 6 + 4);

        pdf.setFont("helvetica", "bold");
        pdf.text(`${label}:`, left, y);

        pdf.setFont("helvetica", "normal");
        pdf.text(valueLines, left + 48, y);

        y += Math.max(valueLines.length * 6, 6) + 2;
    }

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(20);

    pdf.text("AI Student Placement Predictor", left, y);

    y += 9;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    pdf.text("Student Placement Prediction Report", left, y);

    y += 7;

    pdf.setDrawColor(100, 100, 100);
    pdf.line(left, y, right, y);

    y += 12;

    addHeading("Prediction Summary");

    addRow("Student Name", student.full_name || "Anonymous Student");
    addRow("Prediction", result.prediction || "Not available");
    addRow("Placement Probability", `${probability.toFixed(2)}%`);
    addRow("Prediction ID", result.prediction_id ?? "Not available");
    addRow("Prediction Date", predictionDate);

    y += 4;

    addHeading("Personal Information");

    addRow("Email", student.email || "Not provided");

    addRow(
        "Gender",
        student.gender === "M" ? "Male" :
        student.gender === "F" ? "Female" :
        student.gender
    );

    addRow("Work Experience", student.workex);

    y += 4;

    addHeading("Academic Information");

    addRow("10th Percentage", `${student.ssc_p}%`);
    addRow("10th Board", student.school_board);

    addRow("Intermediate Percentage", `${student.hsc_p}%`);
    addRow("Intermediate Board", student.intermediate_board);
    addRow("Intermediate Stream", student.hsc_s);

    addRow("Degree", student.degree_name);
    addRow("Degree Specialization", student.degree_specialization);
    addRow("Degree Percentage", `${student.degree_p}%`);
    addRow("Degree Category", student.degree_t);

    addRow("Higher Education", student.higher_education);

    addRow(
        "Higher Education Specialization",
        student.higher_education_specialization || "Not applicable"
    );

    addRow("Employability Test Percentage", `${student.etest_p}%`);

    y += 4;

    addHeading("Machine Learning Model Information");

    addRow("Model", model.best_model || "Random Forest");

    const accuracy = Number(model.test_metrics?.accuracy);
    const f1 = Number(model.test_metrics?.f1_score);

    addRow(
        "Model Accuracy",
        Number.isFinite(accuracy)
            ? `${(accuracy * 100).toFixed(2)}%`
            : "Not available"
    );

    addRow(
        "Placed Class F1 Score",
        Number.isFinite(f1)
            ? `${(f1 * 100).toFixed(2)}%`
            : "Not available"
    );

    addRow(
        "Training Dataset Records",
        model.total_students ?? "Not available"
    );

    addRow(
        "Dataset Placement Rate",
        Number.isFinite(Number(model.placement_rate))
            ? `${Number(model.placement_rate).toFixed(2)}%`
            : "Not available"
    );

    y += 5;

    addHeading("Important Disclaimer");

    const disclaimer =
        "This report contains an estimated placement prediction generated by a machine learning model. It is not a guarantee of employment or placement. The prediction depends on the model's training data and selected input features. Degree specialization and higher education details are recorded in this report but do not currently influence the prediction model.";

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);

    const disclaimerLines = pdf.splitTextToSize(
        disclaimer,
        pageWidth - 36
    );

    checkPageSpace(disclaimerLines.length * 5 + 10);

    pdf.text(disclaimerLines, left, y);

    const pageCount = pdf.internal.getNumberOfPages();

    for (let page = 1; page <= pageCount; page++) {
        pdf.setPage(page);

        pdf.setFont("helvetica", "italic");
        pdf.setFontSize(8);

        pdf.text(
            "Generated by AI Student Placement Predictor",
            left,
            pageHeight - 10
        );

        pdf.text(
            `Page ${page} of ${pageCount}`,
            right,
            pageHeight - 10,
            { align: "right" }
        );
    }

    const safeName = (student.full_name || "Student")
        .replace(/[^a-z0-9]/gi, "_");

    pdf.save(`Placement_Report_${safeName}.pdf`);
}

async function checkBackend() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);

        const data = await response.json();

        console.log("Backend status:", data);

        if (!response.ok) {
            console.error("Backend health check failed:", data);
        }

    } catch (error) {
        console.error("Backend connection failed:", error);
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("predictionForm");
    const predictBtn = document.getElementById("predictBtn");
    const exampleBtn = document.getElementById("exampleBtn");
    const resetBtn = document.getElementById("resetBtn");
    const downloadReportBtn = document.getElementById("downloadReportBtn");
    const newPredictionBtn = document.getElementById("newPredictionBtn");
    const historySearchBtn = document.getElementById("historySearchBtn");
    const historyEmail = document.getElementById("historyEmail");

    const degree = getField("degree_name");
    const higherEducation = getField("higher_education");

    if (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            predictPlacement();
        });
    }

    if (
        predictBtn &&
        (!form || predictBtn.type !== "submit")
    ) {
        predictBtn.addEventListener("click", function (event) {
            event.preventDefault();
            predictPlacement();
        });
    }

    if (exampleBtn) {
        exampleBtn.addEventListener("click", function (event) {
            event.preventDefault();
            loadExample();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", function (event) {
            event.preventDefault();
            resetForm();
        });
    }

    if (downloadReportBtn) {
        downloadReportBtn.addEventListener("click", downloadReport);
    }

    if (historySearchBtn) {
        historySearchBtn.addEventListener("click", loadPredictionHistory);
    }

    if (historyEmail) {
        historyEmail.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                event.preventDefault();
                loadPredictionHistory();
            }
        });
    }

    if (newPredictionBtn) {
        newPredictionBtn.addEventListener("click", function () {
            resetForm();

            const formSection = document.getElementById("predictionForm");

            if (formSection) {
                formSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    }

    if (degree) {
        degree.addEventListener(
            "change",
            updateDegreeSpecializations
        );
    }

    if (higherEducation) {
        higherEducation.addEventListener(
            "change",
            updateHigherEducationSpecializations
        );
    }

    updateDegreeSpecializations();
    updateHigherEducationSpecializations();

    checkBackend();
    loadModelInfo();
});
