
/* ==========================================
   ROMA AI COMPANION
   APPLICATION + GEMINI CHAT
========================================== */
	const SUPABASE_URL = "https://cniwsptpyyhlaybgkypw.supabase.co/rest/v1/";
	const SUPABASE_ANON_KEY = "sb_publishable_Yn2bsOOsuAwo7XjRM0TDGw_4QuMYGMk"; 

document.addEventListener("DOMContentLoaded", () => {
	


  // =================================
  // ELEMEN WEBSITE
  // =================================

  const expressionButtons = document.querySelectorAll(
    ".expression-button"
  );

  const robotEyes = document.querySelectorAll(".robot-eye");

  const currentExpression = document.getElementById(
    "current-expression"
  );

  const robotCaption = document.querySelector(
    ".robot-caption"
  );

  const messageInput = document.getElementById("message-input");
  const sendButton = document.getElementById("send-button");
  const chatMessages = document.getElementById("chat-messages");
  const chatStatus = document.getElementById("chat-status");

  // =================================
  // DAFTAR EKSPRESI
  // =================================

  const expressions = {
    happy: {
      name: "Happy",
      message: "RoMa sedang merasa senang!",
      eyeHeight: "25px",
      eyeWidth: "38px",
      radius: "50% 50% 45% 45%",
      rotation: "0deg"
    },

    surprise: {
      name: "Surprise",
      message: "Wah! RoMa terkejut!",
      eyeHeight: "65px",
      eyeWidth: "42px",
      radius: "50%",
      rotation: "0deg"
    },

    sleep: {
      name: "Sleep",
      message: "RoMa sedang mengantuk...",
      eyeHeight: "7px",
      eyeWidth: "43px",
      radius: "10px",
      rotation: "0deg"
    },

    sad: {
      name: "Sad",
      message: "RoMa sedang sedih.",
      eyeHeight: "30px",
      eyeWidth: "35px",
      radius: "50%",
      rotation: "15deg"
    },

    angry: {
      name: "Angry",
      message: "RoMa sedang marah!",
      eyeHeight: "18px",
      eyeWidth: "42px",
      radius: "8px",
      rotation: "-12deg"
    },

    waiting: {
      name: "Waiting",
      message: "RoMa sedang menunggumu.",
      eyeHeight: "51px",
      eyeWidth: "31px",
      radius: "50%",
      rotation: "0deg"
    }
  };

  // =================================
  // MENGUBAH EKSPRESI
  // =================================

  function ubahEkspresi(expression) {

    const data = expressions[expression];

    if (!data) return;

    robotEyes.forEach((eye, index) => {

      eye.style.height = data.eyeHeight;
      eye.style.width = data.eyeWidth;
      eye.style.borderRadius = data.radius;

      eye.style.transform =
        index === 0
          ? `rotate(${data.rotation})`
          : `rotate(${-parseFloat(data.rotation)}deg)`;
    });

    currentExpression.textContent = data.name;

    robotCaption.innerHTML =
      `<span class="caption-dot"></span>${data.message}`;

    expressionButtons.forEach((button) => {

      button.classList.toggle(
        "selected",
        button.dataset.expression === expression
      );
    });

    console.log("RoMa expression:", expression);

    fetch(`${SUPABASE_URL}/rest/v1/roma_commands`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "apikey": SUPABASE_ANON_KEY,
    "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    "Prefer": "return=minimal"
  },
  body: JSON.stringify({
    command: expression
  })
})
  .then(async response => {
  const detail = await response.text();

  console.log("Status Supabase:", response.status);
  console.log("Respons Supabase:", detail);

  if (!response.ok) {
    throw new Error(
      "Gagal menyimpan perintah ke Supabase: " + detail
    );
  }

  console.log("Perintah berhasil dikirim:", expression);
})
  .catch(error => {
    console.error("Supabase error:", error);
  });
  }

  expressionButtons.forEach((button) => {

    button.addEventListener("click", () => {
      ubahEkspresi(button.dataset.expression);
    });
  });

  // =================================
  // MENAMPILKAN PESAN CHAT
  // =================================

  function tampilkanPesan(teks, tipe) {

    const message = document.createElement("div");

    message.className =
      tipe === "user" ? "user-message" : "roma-message";

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = tipe === "user" ? "K" : "R";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = teks;

    message.appendChild(avatar);
    message.appendChild(bubble);

    chatMessages.appendChild(message);

    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // =================================
  // MENGIRIM PESAN KE GEMINI
  // =================================

  async function kirimPesan() {

    const pesan = messageInput.value.trim();

    if (!pesan) return;

    // Tampilkan pesan pengguna
    tampilkanPesan(pesan, "user");

    messageInput.value = "";
    messageInput.disabled = true;
    sendButton.disabled = true;

    chatStatus.textContent = "RoMa sedang berpikir...";

    try {

      const response = await fetch("/chat", {

        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          message: pesan
        })

      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal menghubungi RoMa");
      }

      const jawaban = data.reply || "RoMa belum memberikan jawaban.";

      tampilkanPesan(jawaban, "roma");

      chatStatus.textContent = "RoMa siap mengobrol kembali.";

    } catch (error) {

      console.error("Chat error:", error);

      tampilkanPesan(
        "Maaf, koneksi ke RoMa bermasalah. Silakan coba lagi.",
        "roma"
      );

      chatStatus.textContent = "Koneksi bermasalah.";

    } finally {

      messageInput.disabled = false;
      sendButton.disabled = false;
      messageInput.focus();

    }
  }

  // =================================
  // EVENT TOMBOL KIRIM
  // =================================

  sendButton.addEventListener("click", kirimPesan);

  messageInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
      kirimPesan();
    }

  });

  // =================================
  // EKSPRESI AWAL
  // =================================

  ubahEkspresi("waiting");

  console.log("RoMa Assistant berhasil dimuat!");

});
