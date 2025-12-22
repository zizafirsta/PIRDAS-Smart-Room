// SCRIPT SMART ROOM - FINAL (AUTO / MANUAL + BUTTON STATE)

document.addEventListener("DOMContentLoaded", function () {

  // ===============================
  // DATA ARRAY & STATE
  // ===============================
  let suhuData = [];
  let ldrData  = [];
  let labels   = [];
  let manualMode = false; // false = AUTO, true = MANUAL

  // ===============================
  // HELPER: SELECT BUTTON
  // ===============================
  function selectButton(group, activeId) {
    group.forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;

      if (id === activeId) {
        btn.classList.add("selected");
      } else {
        btn.classList.remove("selected");
      }
    });
  }

  // ===============================
  // FORMAT WAKTU REALTIME
  // ===============================
  function getRealtimeLabel() {
    const now = new Date();
    const time = now.toLocaleTimeString("id-ID");
    const date = now.toLocaleDateString("id-ID");
    return time + " (" + date + ")";
  }

  // ===============================
  // ELEMENT
  // ===============================
  const modeText   = document.getElementById("modeText");
  const statusAlat = document.getElementById("statusAlat");
  const suhuEl     = document.getElementById("suhu");
  const cahayaEl   = document.getElementById("cahaya");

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
      options: { responsive: true, animation: false }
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
      options: { responsive: true, animation: false }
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
        labels.push(getRealtimeLabel());

        if (labels.length > 20) {
          suhuData.shift();
          ldrData.shift();
          labels.shift();
        }

        chartSuhu.update();
        chartLdr.update();

        // STATUS SUHU
        if (data.suhu >= 33) {
          suhuEl.innerHTML = `🔥 Panas (${data.suhu}°C)`;
          suhuEl.className = "active";
          document.body.classList.add("bg-panas");
        } else {
          suhuEl.innerHTML = `🌡️ Normal (${data.suhu}°C)`;
          suhuEl.className = "inactive";
          document.body.classList.remove("bg-panas");
        }

        // STATUS CAHAYA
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
  // LOAD STATUS LOGIC
  // ===============================
  function loadLogic() {
    fetch("../backend/logic.php")
      .then(res => res.json())
      .then(data => {
        if (!data) return;

        statusAlat.innerHTML =
          "💡 Lampu: " + (data.lamp ? "<span class='active blink'>ON</span>" : "OFF") +
          " | 🌀 Kipas: " + (data.fan ? "<span class='active spin'>ON</span>" : "OFF");

        if (!manualMode) {
          modeText.innerHTML = "MODE: AUTO";
          selectButton(["btnAuto", "btnManual"], "btnAuto");
        }
      });
  }

  // ===============================
  // KONTROL MANUAL (ON / OFF)
  // ===============================
  window.setControl = function (device, value) {
    manualMode = true;
    modeText.innerHTML = "MODE: MANUAL";
    selectButton(["btnAuto", "btnManual"], "btnManual");

    if (device === "fan") {
      selectButton(["fanOn", "fanOff"], value === 1 ? "fanOn" : "fanOff");
    }

    if (device === "lamp") {
      selectButton(["lampOn", "lampOff"], value === 1 ? "lampOn" : "lampOff");
    }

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

    selectButton(
      ["btnAuto", "btnManual"],
      val === 1 ? "btnManual" : "btnAuto"
    );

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
