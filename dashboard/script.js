// ===============================
// DATA ARRAY & STATE
// ===============================
let suhuData = [];
let ldrData  = [];
let labels   = [];
let manualMode = false; // false = AUTO, true = MANUAL

// ===============================
// CHART SUHU
// ===============================
const chartSuhu = new Chart(
  document.getElementById('chartSuhu').getContext('2d'),
  {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Suhu (°C)',
        data: suhuData,
        borderWidth: 2,
        tension: 0.3,
        borderColor: '#38bdf8'
      }]
    },
    options: {
      responsive: true,
      animation: false
    }
  }
);

// ===============================
// CHART LDR
// ===============================
const chartLdr = new Chart(
  document.getElementById('chartLdr').getContext('2d'),
  {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Cahaya (LDR)',
        data: ldrData,
        borderWidth: 2,
        tension: 0.3,
        borderColor: '#0ea5e9'
      }]
    },
    options: {
      responsive: true,
      animation: false
    }
  }
);

// ===============================
// UPDATE DATA SENSOR & GRAFIK
// ===============================
function updateCharts() {
  fetch('../backend/getSensor.php')
    .then(res => res.json())
    .then(data => {
      if (data.status !== "success") return;

      suhuData.push(parseFloat(data.suhu));
      ldrData.push(parseInt(data.cahaya));
      labels.push(new Date().toLocaleTimeString());

      if (labels.length > 20) {
        suhuData.shift();
        ldrData.shift();
        labels.shift();
      }

      chartSuhu.update();
      chartLdr.update();

      // ===== STATUS SUHU =====
      const suhuEl = document.getElementById("suhu");
      if (data.suhu >= 33) {
        suhuEl.innerHTML = "🔥 Panas (" + data.suhu + "°C)";
        suhuEl.className = "active";
        document.body.classList.add("bg-panas");
      } else {
        suhuEl.innerHTML = "🌡️ Normal (" + data.suhu + "°C)";
        suhuEl.className = "inactive";
        document.body.classList.remove("bg-panas");
      }

      // ===== STATUS CAHAYA =====
      const cahayaEl = document.getElementById("cahaya");
      if (data.cahaya == 1) {
        cahayaEl.innerHTML = "💡 Gelap";
        cahayaEl.className = "active";
      } else {
        cahayaEl.innerHTML = "☀️ Terang";
        cahayaEl.className = "inactive";
      }
    })
    .catch(err => console.error("Sensor error:", err));
}

// ===============================
// LOAD STATUS LOGIC (AUTO / MANUAL)
// ===============================
function loadLogic() {
  fetch('../backend/logic.php')
    .then(res => res.json())
    .then(data => {
      if (data.status !== "success") return;

      document.getElementById("statusAlat").innerHTML =
        "💡 Lampu: " + (data.lamp ? "<span class='active blink'>ON</span>" : "OFF") +
        " | 🌀 Kipas: " + (data.fan ? "<span class='active spin'>ON</span>" : "OFF");

      // Jika AUTO, pastikan teks mode tetap AUTO
      if (!manualMode) {
        document.getElementById("mode").innerHTML = "MODE: AUTO";
      }
    })
    .catch(err => console.error("Logic error:", err));
}

// ===============================
// KONTROL MANUAL (FAN / LAMP)
// ===============================
function setControl(device, value) {
  manualMode = true;
  document.getElementById("mode").innerHTML = "MODE: MANUAL";

  fetch('../backend/updateControl.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: device + '=' + value
  });
}

// ===============================
// SWITCH MODE AUTO / MANUAL
// ===============================
function setMode(val) {
  // val: 0 = AUTO, 1 = MANUAL
  manualMode = (val === 1);

  document.getElementById("mode").innerHTML =
    val === 1 ? "MODE: MANUAL" : "MODE: AUTO";

  fetch('../backend/updateControl.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'mode=' + val
  });
}

// ===============================
// INTERVAL REAL-TIME
// ===============================
setInterval(updateCharts, 2000); // sensor & grafik
setInterval(loadLogic, 1000);    // status alat

updateCharts();
loadLogic();
