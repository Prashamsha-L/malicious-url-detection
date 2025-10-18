// Function to check the URL entered by the user
function checkUrl() {
    const urlInput = document.getElementById("urlInput").value.trim();
    const resultDiv = document.getElementById("result");
    const adviceDiv = document.getElementById("advice");
    const adviceList = document.getElementById("adviceList");
    const historyDiv = document.getElementById("history");

    // Reset the result and advice sections
    resultDiv.className = "";
    resultDiv.innerText = "";
    adviceDiv.classList.add("hidden");
    adviceList.innerHTML = "";
    continueButton.style.display = "none";

    // Check if the input URL is empty
    if (urlInput === "") {
        resultDiv.innerText = "⚠ Please enter a URL.";
        resultDiv.classList.add("empty");
        return;
    }

    // Show loading message
    resultDiv.innerText = "Checking...";
    resultDiv.classList.add("show");

    // Send URL to the backend for analysis
    fetch('/check_url', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: urlInput })
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data.error) {
                resultDiv.innerText = `Error: ${data.error}`;
                resultDiv.classList.add("error");
                return;
            }
            // document.getElementById("checkURL()").addEventListener("click", function () {
            document.querySelector('button[onclick="checkUrl()"]').addEventListener("click", function () {
                // const urlInput = document.getElementById("urlInput").value;
                const resultDiv = document.getElementById("resultDiv");
                const continueButton = document.getElementById("continueButton");
            })

            const isMalicious = data.is_malicious;

            // Display result based on the URL check
            if (isMalicious) {
                resultDiv.innerText = "⚠ Malicious URL detected!";
                resultDiv.classList.add("malicious");
                adviceDiv.classList.remove("hidden");

                // Show advice for malicious URLs
                adviceList.innerHTML = `
                    <li>Avoid clicking or sharing the URL with others.</li>
                    <li>Consider reporting the URL to a cybersecurity authority.</li>
                    <li>Use antivirus software to scan your device.</li>
                    <li>Learn more about URL safety in the <a href="/info" target="_blank">info section</a>.</li>`;
            } else {
                resultDiv.innerText = "✅ Your URL is Safe!";
                resultDiv.classList.add("safe");
                continueButton.style.display = "block";
                continueButton.onclick = () => {
                window.open(urlInput, "_blank");
            }}

            // Save URL result to local storage
            saveUrlResult(urlInput, isMalicious);
            displayHistory();
        })
        .catch(error => {
            resultDiv.innerText = "⚠ An error occurred while checking the URL.";
            resultDiv.classList.add("error");
            console.error("Error:", error);
        });
}

// Function to save the URL result to local storage
function saveUrlResult(url, isMalicious) {
    const history = JSON.parse(localStorage.getItem("urlHistory") || "[]");
    history.push({ url, is_malicious: isMalicious, date: new Date().toLocaleString() });
    localStorage.setItem("urlHistory", JSON.stringify(history));
}

// Function to display the checked URLs in the history section
function displayHistory() {
    const historyDiv = document.getElementById("history");
    const history = JSON.parse(localStorage.getItem("urlHistory") || "[]");

    if (history.length === 0) {
        historyDiv.innerHTML = "<p>No URLs checked yet.</p>";
        return;
    }

    historyDiv.innerHTML = "<ul>" + history.reverse().map(item => `
        <li>
            <strong>${item.url}</strong> - ${item.is_malicious ? "⚠ Malicious" : "✅ Safe"} 
            <em>(${item.date})</em>
        </li>
    `).join('') + "</ul>";
}
function clearUrlHistory() {
    localStorage.removeItem("urlHistory");
    const historyDiv = document.getElementById("history");
    historyDiv.innerHTML = "<p>No URLs checked yet.</p>"; // Update UI
}



// Load the URL history when the page loads
window.onload = displayHistory;



