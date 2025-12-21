// =====================================================
// SCRIPT SMART ROOM - FINAL (AUTO / MANUAL WORKING)
// =====================================================

document.addEventListener("DOMContentLoaded", function () {

  // ===============================
  // DATA ARRAY & STATE
  // ===============================
  let suhuData = [];
  let ldrData  = [];
  let labels   = [];
  let manualMode = false; // false = AUTO, true = MANUAL

  // ===============================
  // ELEMENT
  // ===============================
  const modeText   = document.getElementById("modeText");
  const statusAlat = document.getElementById("statusAlat");
  const suhuEl     = document.getElementById("suhu");
  const cahayaEl  = document.getElementById("cahaya");

  // ===============================
  // CHART SUHU
  // ===============================
  const chartSuhu = new Chart(
    document.getElementById("chartSuhu").getContext("2d"),
    {
      type: "line",
      data: {
        labels: labels,
        datasets: [{
          label: "Suhu (°C)",
          data: suhuData,
          borderWidth: 2,
          tension: 0.3,
          borderColor: "#38bdf8"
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
    document.getElementById("chartLdr").getContext("2d"),
    {
      type: "line",
      data: {
        labels: labels,
        datasets: [{
          label: "Cahaya (LDR)",
          data: ldrData,
          borderWidth: 2,
          tension: 0.3,
          borderColor: "#0ea5e9"
        }]
      },
      options: {
        responsive: true,
        animation: false
      }
    }
  );

  // ===============================
  // UPDATE SENSOR & GRAFIK
  // ===============================
  function updateCharts() {
    fetch("../backend/getSensor.php")
      .then(res => res.json())
      .then(data => {
        if (!data || data.status !== "success") return;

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

        // Status Suhu
        if (data.suhu >= 33) {
          suhuEl.innerHTML = `🔥 Panas (${data.suhu}°C)`;
          suhuEl.className = "active";
          document.body.classList.add("bg-panas");
        } else {
          suhuEl.innerHTML = `🌡️ Normal (${data.suhu}°C)`;
          suhuEl.className = "inactive";
          document.body.classList.remove("bg-panas");
        }

        // Status Cahaya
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
    fetch("../backend/logic.php")
      .then(res => res.json())
      .then(data => {
        if (!data) return;

        statusAlat.innerHTML =
          "💡 Lampu: " + (data.lamp ? "<span class='active blink'>ON</span>" : "OFF") +
          " | 🌀 Kipas: " + (data.fan ? "<span class='active spin'>ON</span>" : "OFF");

        // Jika AUTO, jangan biarkan UI terkunci MANUAL
        if (!manualMode) {
          modeText.innerHTML = "MODE: AUTO";
        }
      })
      .catch(err => console.error("Logic error:", err));
  }

  // ===============================
  // KONTROL MANUAL
  // ===============================
  window.setControl = function (device, value) {
    manualMode = true;
    modeText.innerHTML = "MODE: MANUAL";

    fetch("../backend/updateControl.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: device + "=" + value
    });
  };

  // ===============================
  // SWITCH MODE AUTO / MANUAL
  // ===============================
  window.setMode = function (val) {
    manualMode = (val === 1);
    modeText.innerHTML = val === 1 ? "MODE: MANUAL" : "MODE: AUTO";

    fetch("../backend/updateControl.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "mode=" + val
    });
  };

  // ===============================
  // INTERVAL REAL-TIME
  // ===============================
  setInterval(updateCharts, 2000);
  setInterval(loadLogic, 1000);

  updateCharts();
  loadLogic();

});
