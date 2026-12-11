let currentImageUrl = "";

function generateImage() {
    const promptInput = document.getElementById("promptInput").value.trim();
    if (!promptInput) {
        alert("Silakan masukkan deskripsi gambar (prompt) terlebih dahulu!");
        return;
    }

    const model = document.getElementById("modelSelect").value;
    const ratio = document.getElementById("ratioSelect").value.split("x");
    const width = ratio[0];
    const height = ratio[1];
    const enhance = document.getElementById("enhanceCheck").checked;
    
    let seed = document.getElementById("seedInput").value;
    if (!seed) {
        seed = Math.floor(Math.random() * 1000000);
    }

    const resultSection = document.getElementById("resultSection");
    const loader = document.getElementById("loader");
    const imageWrapper = document.getElementById("imageWrapper");
    const generateBtn = document.getElementById("generateBtn");

    resultSection.style.display = "block";
    loader.style.display = "block";
    imageWrapper.style.display = "none";
    generateBtn.disabled = true;

    const encodedPrompt = encodeURIComponent(promptInput);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&model=${model}&seed=${seed}&enhance=${enhance}&nologo=true`;
    currentImageUrl = imageUrl;

    const imgElement = document.getElementById("resultImage");
    
    imgElement.onload = function() {
        loader.style.display = "none";
        imageWrapper.style.display = "block";
        generateBtn.disabled = false;
    };

    imgElement.onerror = function() {
        loader.style.display = "none";
        generateBtn.disabled = false;
        alert("Gagal memuat gambar dari server AI. Coba lagi beberapa saat.");
    };

    imgElement.src = imageUrl;
}

function randomSeedAndGenerate() {
    document.getElementById("seedInput").value = Math.floor(Math.random() * 1000000);
    generateImage();
}

async function downloadImage() {
    if (!currentImageUrl) return;
    try {
        const response = await fetch(currentImageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `utuh066-ai-${Date.now()}.jpg`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    } catch (error) {
        window.open(currentImageUrl, "_blank");
    }
}
