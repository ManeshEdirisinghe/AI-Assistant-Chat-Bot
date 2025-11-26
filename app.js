function sendPromt() {
    let txtPromt = document.getElementById("txtPromt");
    let userMessage = txtPromt.value.trim();

    if (!userMessage) return;

    addMessage(userMessage, 'user');

    txtPromt.value = '';

    const btnSend = document.getElementById("btnSend");
    btnSend.disabled = true;

    const loadingDiv = addLoadingIndicator();

    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("X-goog-api-key", "AIzaSyDSZY_u_zPu5zt6JIyNXOir55O7DpFevBc");

    const raw = JSON.stringify({
        "contents": [
            {
                "parts": [
                    {
                        "text": userMessage
                    }
                ]
            }
        ]
    });

    const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: raw,
        redirect: "follow"
    };

    fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent", requestOptions)
        .then((response) => response.json())
        .then((result) => {
            loadingDiv.remove();

            const botResponse = result.candidates[0].content.parts[0].text;
            addMessage(botResponse, 'bot');

            console.log(botResponse);
        })
        .catch((error) => {
            loadingDiv.remove();

            addMessage("Sorry, something went wrong. Please try again.", 'bot');
            console.error(error);
        })
        .finally(() => {
            btnSend.disabled = false;
            txtPromt.focus();
        });
}

function addMessage(text, type) {
    const content = document.getElementById("content");
    const messageDiv = document.createElement("div");
    messageDiv.className = `message ${type}-message`;

    if (type === 'bot') {
        messageDiv.innerHTML = marked.parse(text);
    } else {
        messageDiv.textContent = text;
    }

    const timeDiv = document.createElement("div");
    timeDiv.className = "message-time";
    const now = new Date();
    timeDiv.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    messageDiv.appendChild(timeDiv);

    content.appendChild(messageDiv);

    content.scrollTop = content.scrollHeight;

    return messageDiv;
}

function addLoadingIndicator() {
    const content = document.getElementById("content");
    const loadingDiv = document.createElement("div");
    loadingDiv.className = "message bot-message loading";

    for (let i = 0; i < 3; i++) {
        const dot = document.createElement("span");
        dot.className = "loading-dot";
        loadingDiv.appendChild(dot);
    }

    content.appendChild(loadingDiv);
    content.scrollTop = content.scrollHeight;

    return loadingDiv;
}

document.getElementById("txtPromt").addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        sendPromt();
    }
});