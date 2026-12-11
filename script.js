let currentImageUrl = "";
let retryTimer = null;

function buildImageUrl(promptText, model, width, height, seed, enhance) {
    const encodedPrompt = encodeURIComponent(promptText);
    return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&model=${model}&seed=${seed}&enhance=${enhance}&nologo=true&_t=${Date.now()}`;
}

function isBusyImage(img) {
    // Deteksi gambar placeholder "Busy right now" (biasanya rasio 3:4 / tinggi ~1024 di lebar 768)
    const ratio = img.naturalHeight / (img.naturalWidth || 1);
    return img.naturalWidth === 768 && img.naturalHeight === 1024 && Math.abs(ratio - (4 / 3)) < 0.05;
}

function generateImage(attempt = 1, maxRetries = 8, customSeed = null) {
    if (attempt === 1 && retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
    }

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

    let seedInputEl = document.getElementById("seedInput");
    let seed = customSeed !== null ? customSeed : seedInputEl.value;
    if (!seed) {
        seed = Math.floor(Math.random() * 1000000);
        seedInputEl.value = seed;
    }

    const resultSection = document.getElementById("resultSection");
    const loader = document.getElementById("loader");
    const loaderText = document.getElementById("loaderText");
    const imageWrapper = document.getElementById("imageWrapper");
    const generateBtn = document.getElementById("generateBtn");
    const btnText = document.getElementById("btnText");

    resultSection.style.display = "block";
    loader.style.display = "block";
    imageWrapper.style.display = "none";
    generateBtn.disabled = true;
    btnText.textContent = attempt > 1 ? `Mencoba Ulang (${attempt}/${maxRetries})...` : "Sedang Membuat...";
    loaderText.textContent = attempt > 1
        ? `Server lagi sibuk, mencoba ulang otomatis (${attempt} dari ${maxRetries})...`
        : "Sedang melukis imajinasimu...";

    const imageUrl = buildImageUrl(promptInput, model, width, height, seed, enhance);
    currentImageUrl = imageUrl;

    const imgElement = document.getElementById("resultImage");

    imgElement.onload = function () {
        // Jika kebetulan dapat gambar "Busy right now", coba ulang otomatis sampai berhasil
        if (isBusyImage(imgElement) && attempt < maxRetries) {
            const delayMs = 2500 + attempt * 1000;
            loaderText.textContent = `Antrean server penuh, coba lagi otomatis dalam ${Math.round(delayMs / 1000)} detik (${attempt}/${maxRetries})...`;
            retryTimer = setTimeout(() => {
                generateImage(attempt + 1, maxRetries, seed);
            }, delayMs);
            return;
        }

        loader.style.display = "none";
        imageWrapper.style.display = "block";
        generateBtn.disabled = false;
        btnText.textContent = "Buat Gambar Sekarang";
    };

    imgElement.onerror = function () {
        if (attempt < maxRetries) {
            const delayMs = 2500 + attempt * 1000;
            loaderText.textContent = `Gagal memuat, mencoba ulang otomatis dalam ${Math.round(delayMs / 1000)} detik (${attempt}/${maxRetries})...`;
            retryTimer = setTimeout(() => {
                generateImage(attempt + 1, maxRetries, seed);
            }, delayMs);
            return;
        }

        loader.style.display = "none";
        generateBtn.disabled = false;
        btnText.textContent = "Buat Gambar Sekarang";
        alert("Server AI masih sibuk setelah beberapa percobaan. Coba klik tombol lagi beberapa saat.");
    };

    imgElement.src = imageUrl;
}

function randomSeedAndGenerate() {
    const newSeed = Math.floor(Math.random() * 1000000);
    document.getElementById("seedInput").value = newSeed;
    generateImage(1, 8, newSeed);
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
