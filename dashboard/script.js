// ===============================
// DATA ARRAY
// ===============================
let suhuData = [];
let ldrData  = [];
let labels   = [];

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
    }
  }
);

// ===============================
// UPDATE DATA SENSOR
// ===============================
function updateCharts() {
  fetch('../backend/getSensor.php')
    .then(res => res.json())
    .then(data => {
      if (!data) return;

      suhuData.push(parseFloat(data.suhu));
      ldrData.push(parseInt(data.cahaya));
      labels.push(new Date().toLocaleTimeString());

      // batasi jumlah data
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
    });
}

// ===============================
// LOAD STATUS LOGIC (KONTROL)
// ===============================
function loadLogic() {
  fetch('../backend/logic.php')
    .then(res => res.json())
    .then(data => {
      document.getElementById("statusAlat").innerHTML =
        "💡 Lampu: " + (data.lampu ? "<span class='active blink'>ON</span>" : "OFF") +
        " | 🌀 Kipas: " + (data.kipas ? "<span class='active spin'>ON</span>" : "OFF");
    });
}

// ===============================
// KONTROL MANUAL KIPAS
// ===============================
function setKipas(val) {
  fetch('../backend/updateControl.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'kipas=' + val
  });
}

// ===============================
// INTERVAL REAL-TIME
// ===============================
setInterval(updateCharts, 2000);
setInterval(loadLogic, 1000);

updateCharts();
loadLogic();
