// ===== VARIABLES GLOBALES - INDEXEDDB =====
const params = new URLSearchParams(window.location.search);
const mesParam = params.get("mes") || "0";
const diaParam = params.get("dia") || "1";
const anoParam = params.get("ano") || "2025";
const storageKey = `recuerdo_${mesParam}_${diaParam}_${anoParam}`;

let db;
const dbName = "RecuerdosDB";
const storeName = "recuerdos";

// ===== INDEXEDDB FUNCTIONS =====
const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (e) => {
      const database = e.target.result;
      if (!database.objectStoreNames.contains(storeName)) {
        database.createObjectStore(storeName, { keyPath: "id" });
      }
    };
  });
};

const saveToIndexedDB = (data) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], "readwrite");
    const store = transaction.objectStore(storeName);
    const request = store.put({ id: storageKey, data: data, timestamp: Date.now() });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

const loadFromIndexedDB = () => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], "readonly");
    const store = transaction.objectStore(storeName);
    const request = store.get(storageKey);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result?.data || null);
  });
};

// ===== MARCAR DÍA COMO GUARDADO =====
const markDayAsHasSaved = (month, year, day) => {
  const key = `dayWithData_${month}_${year}`;
  const savedDays = localStorage.getItem(key);
  const daysArray = savedDays ? JSON.parse(savedDays) : [];
  
  if (!daysArray.includes(parseInt(day))) {
    daysArray.push(parseInt(day));
    localStorage.setItem(key, JSON.stringify(daysArray));
  }
};

const getDaysWithSavedData = (month, year) => {
  const key = `dayWithData_${month}_${year}`;
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : [];
};

// ===== INICIALIZACIÓN =====
document.addEventListener("DOMContentLoaded", async () => {
  await initDB();

  const canvasElement = document.getElementById("recuerdoCanvas");
  
  if (!canvasElement) {
    console.error("❌ Canvas no encontrado");
    return;
  }

  const canvas = new fabric.Canvas("recuerdoCanvas", {
    backgroundColor: "#ffffff",
    selection: true,
    preserveObjectStacking: true,
    renderOnAddRemove: true,
    width: 800,
    height: 600,
  });

  // ===== SINCRONIZAR TAMAÑO CON CONTENEDOR =====
  function resizeCanvas() {
    const main = document.querySelector("main.recuerdo-lienzo");
    if (!main) return;

    const rect = main.getBoundingClientRect();
    const width = Math.max(rect.width * 0.95, 600);
    const height = Math.max(rect.height * 0.9, 400);
    
    canvas.setDimensions({ width, height });
    canvas.renderAll();
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  setTimeout(() => canvas.renderAll(), 100);

  // ===== AÑADIR TEXTO =====
  document.getElementById("add-text").onclick = () => {
    const text = new fabric.IText("Nuevo texto", {
      left: 50,
      top: 50,
      fontSize: 22,
      fill: "#000",
      fontFamily: "Poppins",
      editable: true,
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    text.enterEditing();
    canvas.renderAll();
    console.log("✅ Texto añadido");
  };

  // ===== SUBIR IMAGEN =====
  document.getElementById("upload-image").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      fabric.Image.fromURL(reader.result, (img) => {
        img.scaleToWidth(200);
        canvas.add(img);
        canvas.centerObject(img);
        img.setCoords();
        canvas.renderAll();
        console.log("✅ Imagen añadida");
      }, { crossOrigin: "anonymous" });
    };
    reader.readAsDataURL(file);
  };

  // ===== CAMBIAR COLOR FONDO =====
  document.getElementById("background-color").addEventListener("input", (e) => {
    canvas.setBackgroundColor(e.target.value, canvas.renderAll.bind(canvas));
  });

  // ===== OBTENER TEXTO ACTIVO =====
  const getText = () => {
    const obj = canvas.getActiveObject();
    return obj && obj.type === "i-text" ? obj : null;
  };

  // ===== CAMBIAR COLOR DE TEXTO =====
  document.getElementById("color-picker").addEventListener("input", (e) => {
    const t = getText();
    if (t) {
      t.set("fill", e.target.value);
      canvas.renderAll();
    }
  });

  // ===== CAMBIAR FUENTE =====
  document.getElementById("font-family").addEventListener("change", (e) => {
    const t = getText();
    if (t) {
      t.set("fontFamily", e.target.value);
      canvas.renderAll();
    }
  });

  // ===== TOGGLE PROPIEDADES =====
  const toggle = (prop, val1, val2) => {
    const t = getText();
    if (t) {
      t.set(prop, t[prop] === val1 ? val2 : val1);
      canvas.renderAll();
    }
  };

  document.getElementById("bold").onclick = () => toggle("fontWeight", "bold", "normal");
  document.getElementById("italic").onclick = () => toggle("fontStyle", "italic", "normal");

  document.getElementById("increase-font").onclick = () => {
    const t = getText();
    if (t) {
      t.set("fontSize", (t.fontSize || 22) + 2);
      canvas.renderAll();
    }
  };

  document.getElementById("decrease-font").onclick = () => {
    const t = getText();
    if (t && t.fontSize > 6) {
      t.set("fontSize", t.fontSize - 2);
      canvas.renderAll();
    }
  };

  document.getElementById("align-left").onclick = () => {
    const t = getText();
    if (t) {
      t.set("textAlign", "left");
      canvas.renderAll();
    }
  };

  document.getElementById("align-center").onclick = () => {
    const t = getText();
    if (t) {
      t.set("textAlign", "center");
      canvas.renderAll();
    }
  };

  document.getElementById("align-right").onclick = () => {
    const t = getText();
    if (t) {
      t.set("textAlign", "right");
      canvas.renderAll();
    }
  };

  // ===== ELIMINAR OBJETO =====
  document.getElementById("delete-object").onclick = () => {
    const obj = canvas.getActiveObject();
    if (obj) {
      canvas.remove(obj);
      canvas.renderAll();
      console.log("✅ Objeto eliminado");
    }
  };

  // ===== GUARDAR EN INDEXEDDB =====
  document.getElementById("save-canvas").onclick = async () => {
    try {
      const data = JSON.stringify(canvas.toJSON());
      await saveToIndexedDB(data);
      
      // ✅ Marcar el día como guardado
      markDayAsHasSaved(mesParam, anoParam, diaParam);
      
      alert(`✅ Recuerdo guardado correctamente (${(data.length / 1024).toFixed(2)} KB)`);
      console.log("✅ Guardado en IndexedDB");
    } catch (error) {
      alert(`❌ Error al guardar: ${error.message}`);
      console.error("Error guardando:", error);
    }
  };

  // ===== DESCARGAR PNG =====
  document.getElementById("download-image").onclick = () => {
    try {
      const link = document.createElement("a");
      link.href = canvas.toDataURL({ format: "png", quality: 1 });
      link.download = `recuerdo-${mesParam}-${diaParam}-${anoParam}.png`;
      link.click();
      console.log("✅ PNG descargado");
    } catch (error) {
      alert(`❌ Error al descargar: ${error.message}`);
    }
  };

  // ===== VOLVER =====
  document.getElementById("go-back").onclick = () => {
    window.location.href = "index.html";
  };

  // ===== CARGAR DATOS GUARDADOS =====
  try {
    const savedData = await loadFromIndexedDB();
    if (savedData) {
      canvas.loadFromJSON(JSON.parse(savedData), () => {
        canvas.renderAll();
        console.log("✅ Datos cargados desde IndexedDB");
      });
    }
  } catch (error) {
    console.error("Error cargando datos:", error);
  }

  // ===== EVENTOS DE RENDERIZADO =====
  canvas.on("object:modified", () => canvas.renderAll());
  canvas.on("object:added", () => canvas.renderAll());
  canvas.on("object:removed", () => canvas.renderAll());
  canvas.on("selection:created", () => canvas.renderAll());
  canvas.on("selection:updated", () => canvas.renderAll());

  console.log("✅ Canvas inicializado correctamente");
  console.log(`Recuerdo: ${mesParam}/${diaParam}/${anoParam}`);
});
