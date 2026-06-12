let myChart;
let reportData = {};

let analysisHistory =
    JSON.parse(
        localStorage.getItem(
            "analysisHistory"
        )
    ) || [];
const analyzeBtn = document.getElementById("analyzeBtn");

let uploadedResumeText = "";

const jobSkills = {

    frontend: [
        "html",
        "css",
        "javascript",
        "react",
        "git"
    ],

    backend: [
        "node",
        "express",
        "sql",
        "mongodb",
        "git"
    ],

    java: [
        "java",
        "oop",
        "sql",
        "spring",
        "git"
    ]
};

const interviewDB = {

    html: [
        "What is the difference between inline and block elements?",
        "What is semantic HTML?"
    ],

    css: [
        "What is Flexbox?",
        "What is the difference between Flexbox and Grid?"
    ],

    javascript: [
        "What is event bubbling?",
        "What are closures in JavaScript?"
    ],

    react: [
        "What are React Hooks?",
        "Explain the Virtual DOM."
    ],

    git: [
        "What is Git?",
        "Difference between merge and rebase?"
    ],

    sql: [
        "What is a primary key?",
        "What is normalization?"
    ],

    java: [
        "What is JVM?",
        "Explain method overloading."
    ]

};



document
    .getElementById("resumeFile")
    .addEventListener("change", async function (event) {

        const file =
            event.target.files[0];

        if (!file) return;

        if (file.type === "text/plain") {

            const reader =
                new FileReader();

            reader.onload = function (e) {

                uploadedResumeText =
                    e.target.result;

                document
                    .getElementById("resumeText")
                    .value = uploadedResumeText;

            };

            reader.readAsText(file);

        }

        else if (file.type === "application/pdf") {

            const fileReader =
                new FileReader();

            fileReader.onload =
                async function () {

                    const typedArray =
                        new Uint8Array(
                            this.result
                        );

                    const pdf =
                        await pdfjsLib
                            .getDocument(
                                typedArray
                            ).promise;

                    let text = "";

                    for (
                        let pageNum = 1;
                        pageNum <= pdf.numPages;
                        pageNum++
                    ) {

                        const page =
                            await pdf.getPage(
                                pageNum
                            );

                        const content =
                            await page
                                .getTextContent();

                        const pageText =
                            content.items
                                .map(
                                    item =>
                                        item.str
                                )
                                .join(" ");

                        text += pageText + "\n";
                    }
                    uploadedResumeText =
                        text;

                    document
                        .getElementById("resumeText")
                        .value = text;

                };

            fileReader
                .readAsArrayBuffer(file);

        }
    });

analyzeBtn.addEventListener("click", () => {


    document.getElementById("loadingText").innerText = "Analyzing Resume...";

    const resumeText =
        document.getElementById("resumeText")
            .value
            .toLowerCase();

    const selectedRole =
        document.getElementById("jobRole")
            .value;

    document.getElementById("roleDisplay").innerText =
        selectedRole;

    const skillsDatabase =
        jobSkills[selectedRole];

    let detectedSkills = [];

    skillsDatabase.forEach(skill => {

        if (resumeText.includes(skill)) {

            detectedSkills.push(skill);

        }
    });

    let missingSkills = [];

    skillsDatabase.forEach(skill => {

        if (!detectedSkills.includes(skill)) {

            missingSkills.push(skill);

        }

    });

    const atsScore = Math.round(
        (detectedSkills.length /
            skillsDatabase.length) * 100
    );

    let suggestions = [];

    if (atsScore < 50) {

        suggestions.push(
            "Your ATS score is low. Add more relevant skills."
        );

    } else if (atsScore < 80) {

        suggestions.push(
            "Good resume, but there is room for improvement."
        );

    } else {

        suggestions.push(
            "Excellent resume profile."
        );

    }

    if (missingSkills.includes("react")) {

        suggestions.push(
            "Learn React and add a React project."
        );

    }

    if (missingSkills.includes("git")) {

        suggestions.push(
            "Mention Git and GitHub experience."
        );

    }

    if (missingSkills.includes("sql")) {

        suggestions.push(
            "Include database skills and SQL projects."
        );

    }

    if (missingSkills.includes("mongodb")) {

        suggestions.push(
            "Learn MongoDB for backend development."
        );
    }
    if (missingSkills.includes("spring")) {

        suggestions.push(
            "Learn Spring Framework for Java development."
        );

    }

    if (missingSkills.includes("oop")) {

        suggestions.push(
            "Strengthen Object-Oriented Programming concepts."
        );
    }
    reportData = {

        role: selectedRole,

        score: atsScore,

        detectedSkills: detectedSkills,

        missingSkills: missingSkills,

        suggestions: suggestions

    };


    analysisHistory.push({

        role: selectedRole,

        score: atsScore,

        date: new Date().toLocaleString()

    });



    if (analysisHistory.length > 5) {

        analysisHistory.shift();

    }

    localStorage.setItem(

        "analysisHistory",

        JSON.stringify(
            analysisHistory
        )

    );

    const scoreElement =
        document.getElementById("score");

    scoreElement.innerText =
        atsScore + "%";

    if (atsScore < 50) {

        scoreElement.style.color = "red";
        scoreElement.style.borderColor = "red";

    }
    else if (atsScore < 80) {

        scoreElement.style.color = "orange";
        scoreElement.style.borderColor = "orange";

    }
    else {

        scoreElement.style.color = "green";
        scoreElement.style.borderColor = "green";

    }

    const skillsList =
        document.getElementById("skills");

    skillsList.innerHTML = "";

    detectedSkills.forEach(skill => {

        skillsList.innerHTML +=
            `<li>${skill}</li>`;

    });

    const progressContainer =
        document.getElementById("skillProgress");

    progressContainer.innerHTML = "";

    skillsDatabase.forEach(skill => {

        const percentage =
            detectedSkills.includes(skill)
                ? 100
                : 0;

        progressContainer.innerHTML += `

        <div class="progress-container">

            <p>
                ${skill.toUpperCase()}
                - ${percentage}%
            </p>

            <div class="progress-bar">

                <div
                class="progress"
                style="
                width:${percentage}%">
                </div>

            </div>

        </div>

    `;

    });

    const missingList =
        document.getElementById("missing");

    missingList.innerHTML = "";

    missingSkills.forEach(skill => {

        missingList.innerHTML +=
            `<li>${skill}</li>`;

    });

    const suggestionsList =
        document.getElementById("suggestions");

    suggestionsList.innerHTML = "";

    suggestions.forEach(item => {

        suggestionsList.innerHTML +=
            `<li>${item}</li>`;

    });

    const detectedCount =
        detectedSkills.length;

    const missingCount =
        missingSkills.length;

    const ctx =
        document.getElementById("skillChart");

    if (myChart) {

        myChart.destroy();

    }

    myChart = new Chart(ctx, {

        type: "pie",

        data: {

            labels: [
                "Detected Skills",
                "Missing Skills"
            ],

            datasets: [{

                data: [
                    detectedCount,
                    missingCount
                ]

            }]

        }

    });

    const questionList =
        document.getElementById("interviewQuestions");


    questionList.innerHTML = "";

    detectedSkills.forEach(skill => {

        if (interviewDB[skill]) {

            interviewDB[skill].forEach(question => {

                questionList.innerHTML +=
                    `<li>${question}</li>`;

            });

        }

    });


    document.getElementById("loadingText").innerText = "Analysis Complete";

});




function renderHistory() {

    const historyList =
        document.getElementById("historyList");

    historyList.innerHTML = "";

    analysisHistory.forEach(item => {

        historyList.innerHTML +=
            `<li>
            ${item.role} -
            ${item.score}%
            (${item.date})
        </li>`;

    });

}

renderHistory();




document
    .getElementById("downloadBtn")
    .addEventListener("click", () => {

        const { jsPDF } = window.jspdf;

        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text("AI Resume Analyzer Report", 20, 20);

        doc.setFontSize(12);

        doc.text(
            "Role: " + reportData.role,
            20,
            40
        );

        doc.text(
            "ATS Score: " +
            reportData.score + "%",
            20,
            50
        );

        doc.text(
            "Detected Skills: " +
            reportData.detectedSkills.join(", "),
            20,
            70
        );


        doc.text(
            "Missing Skills: " +
            reportData.missingSkills.join(", "),
            20,
            90
        );

        doc.text(
            "Suggestions:",
            20,
            110
        );

        let y = 120;

        reportData.suggestions.forEach(item => {

            doc.text(
                "- " + item,
                20,
                y
            );

            y += 10;

        });

        doc.save(
            "ATS_Report.pdf"
        );

    });

document
    .getElementById("clearHistoryBtn")
    .addEventListener("click", () => {

        localStorage.removeItem(
            "analysisHistory"
        );

        analysisHistory = [];

        document
            .getElementById(
                "historyList"
            )
            .innerHTML =
            "<li>No history available</li>";

    });

const themeBtn =
    document.getElementById("themeBtn");

let themes = [
    "light-mode",
    "dark-mode",
    "blue-mode"
];

let currentTheme = 0;

themeBtn.addEventListener("click", () => {

    document.body.classList.remove(
        ...themes
    );

    currentTheme++;

    if (currentTheme >= themes.length) {

        currentTheme = 0;

    }

    document.body.classList.add(
        themes[currentTheme]
    );

});