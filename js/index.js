// ===== CONSTANTES Y VARIABLES GLOBALES =====
const months = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const daysInMonth = {
  0: 31, 1: 28, 2: 31, 3: 30, 4: 31, 5: 30,
  6: 31, 7: 31, 8: 30, 9: 31, 10: 30, 11: 31
};

// ===== ELEMENTOS DEL DOM =====
const sidebar = document.querySelector("aside");
const toggleBtn = document.getElementById("menu-toggle");
const daysContainer = document.getElementById("days-container");
const monthTitle = document.getElementById("month-title");
const addDayBtn = document.getElementById("add-day");
const addYearBtn = document.getElementById("add-year-btn");
const yearsContainer = document.querySelector(".years");

// Variables globales para el mes/año actual
let currentMonth = null;
let currentYear = null;

// ===== VERIFICAR AÑO BISIESTO =====
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

function getDaysInMonth(month, year) {
  if (month === 1 && isLeapYear(year)) return 29;
  return daysInMonth[month];
}

// ===== STORAGE FUNCTIONS =====
const loadYears = () => {
  const saved = localStorage.getItem("customYears");
  return saved ? JSON.parse(saved) : [];
};

const saveYears = (years) => {
  localStorage.setItem("customYears", JSON.stringify(years));
};

const saveDynamicDays = (month, year, days) => {
  const key = `dynamicDays_${month}_${year}`;
  localStorage.setItem(key, JSON.stringify(days));
};

const loadDynamicDays = (month, year) => {
  const key = `dynamicDays_${month}_${year}`;
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : [];
};

// ===== OBTENER DÍAS CON DATOS GUARDADOS =====
const getDaysWithSavedData = (month, year) => {
  const key = `dayWithData_${month}_${year}`;
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : [];
};

// ===== TOGGLE MENU MÓVIL =====
if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("active");
  });
}

// ===== RENDERIZAR AÑOS EN SIDEBAR =====
const renderYears = () => {
  yearsContainer.innerHTML = "";
  const customYears = loadYears();

  const defaultYears = [];
  defaultYears.push({ year: 2025, startMonth: 6, endMonth: 11 });
  defaultYears.push({ year: 2026, startMonth: 0, endMonth: 11 });

  const allYears = [...defaultYears, ...customYears];

  allYears.forEach((yearObj, index) => {
    const yearDiv = document.createElement("div");
    yearDiv.classList.add("year");
    yearDiv.dataset.yearIndex = index;
    yearDiv.dataset.isCustom = yearObj.isCustom ? "true" : "false";

    const yearTitle = document.createElement("h3");
    yearTitle.classList.add("year-title");
    yearTitle.dataset.year = yearObj.year;
    yearTitle.innerHTML = `📅 ${yearObj.year}`;

    if (yearObj.isCustom) {
      const deleteYearBtn = document.createElement("button");
      deleteYearBtn.className = "delete-year-btn";
      deleteYearBtn.innerHTML = "✕";
      deleteYearBtn.title = "Eliminar año";
      deleteYearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (confirm(`¿Estás seguro de que deseas eliminar el año ${yearObj.year}?`)) {
          const updatedYears = customYears.filter((_, i) => i !== (index - defaultYears.length));
          saveYears(updatedYears);
          renderYears();
          monthTitle.textContent = "Selecciona un mes";
          daysContainer.innerHTML = "";
        }
      });
      yearTitle.appendChild(deleteYearBtn);
    }

    yearTitle.addEventListener("click", (e) => {
      if (!e.target.classList.contains("delete-year-btn")) {
        e.stopPropagation();

        document.querySelectorAll(".year").forEach(y => {
          if (y !== yearDiv) {
            y.classList.remove("active");
          }
        });

        yearDiv.classList.toggle("active");
      }
    });

    yearDiv.appendChild(yearTitle);

    const monthList = document.createElement("ul");
    monthList.classList.add("month-list");

    const startMonth = yearObj.startMonth || 0;
    const endMonth = yearObj.endMonth || 11;

    for (let i = startMonth; i <= endMonth; i++) {
      const li = document.createElement("li");
      li.dataset.month = i;
      li.textContent = months[i];

      li.addEventListener("click", (e) => {
        e.stopPropagation();
        selectMonth(i, yearObj.year);
      });

      monthList.appendChild(li);
    }

    yearDiv.appendChild(monthList);
    yearsContainer.appendChild(yearDiv);
  });
};

// ===== SELECCIONAR MES =====
const selectMonth = (month, year) => {
  currentMonth = month;
  currentYear = year;
  const dynamicDays = loadDynamicDays(month, year);
  renderDays(month, year, dynamicDays);
  sidebar.classList.remove("active");
};

// ===== RENDERIZAR DÍAS =====
const renderDays = (month, year, dynamicDays = []) => {
  const totalDays = getDaysInMonth(month, year);
  const daysWithData = getDaysWithSavedData(month, year);
  
  monthTitle.textContent = `📅 ${months[month]} ${year}`;
  monthTitle.dataset.currentMonth = month;
  monthTitle.dataset.currentYear = year;
  daysContainer.innerHTML = "";

  // Días válidos del mes
  for (let i = 1; i <= totalDays; i++) {
    const day = document.createElement("div");
    day.classList.add("day");
    day.textContent = i;

    // ✅ Si el día tiene datos guardados, pintarlo verde
    if (daysWithData.includes(i)) {
      day.classList.add("has-data");
    }

    day.addEventListener("click", () => {
      window.location.href = `recuerdo.html?mes=${month}&dia=${i}&ano=${year}`;
    });

    daysContainer.appendChild(day);
  }

  // Días dinámicos agregados
  dynamicDays.forEach((dayNum) => {
    const day = document.createElement("div");
    day.classList.add("day", "dynamic-day");
    day.textContent = dayNum;
    day.style.position = "relative";

    // ✅ Si el día dinámico tiene datos, también verde
    if (daysWithData.includes(dayNum)) {
      day.classList.add("has-data");
    }

    day.addEventListener("click", () => {
      if (confirm(`¿Ir al día ${dayNum}?`)) {
        window.location.href = `recuerdo.html?mes=${month}&dia=${dayNum}&ano=${year}`;
      }
    });

    const deleteBtn = document.createElement("span");
    deleteBtn.innerHTML = "✕";
    deleteBtn.className = "delete-day-btn";

    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const updatedDays = dynamicDays.filter(d => d !== dayNum);
      saveDynamicDays(month, year, updatedDays);
      renderDays(month, year, updatedDays);
    });

    day.appendChild(deleteBtn);
    daysContainer.appendChild(day);
  });

  console.log(`Mes: ${months[month]} ${year} | Días con datos: ${daysWithData.length}`);
};

// ===== AGREGAR NUEVO DÍA DINÁMICO - DESHABILITADO =====
addDayBtn.style.display = "none"; // ✅ Ocultar botón "Agregar Día"

// ===== AGREGAR NUEVO AÑO =====
addYearBtn.addEventListener("click", () => {
  const year = parseInt(prompt("Ingresa el año a agregar:", new Date().getFullYear()));

  if (isNaN(year) || year < 1900 || year > 2100) {
    alert("❌ Por favor ingresa un año válido (1900-2100)");
    return;
  }

  const customYears = loadYears();

  if (customYears.some(y => y.year === year)) {
    alert(`⚠️ El año ${year} ya existe`);
    return;
  }

  customYears.push({
    year: year,
    startMonth: 0,
    endMonth: 11,
    isCustom: true
  });

  saveYears(customYears);
  renderYears();
  alert(`✅ Año ${year} agregado correctamente con 12 meses vacíos`);
});

// ===== CERRAR SIDEBAR AL HACER CLICK EN MAIN =====
document.querySelector("main").addEventListener("click", () => {
  sidebar.classList.remove("active");
});

// ===== INICIALIZAR =====
document.addEventListener("DOMContentLoaded", () => {
  renderYears();
  console.log("✅ Página index.html cargada correctamente");
});
