/* =========================================================
   PENALTY LIST WIDGET
   PANEL 2 / GROUP 2
   script.js
   ========================================================= */


/* =========================================================
   1. CONFIG
   ========================================================= */

const URL_PARAMS =
  new URLSearchParams(
    window.location.search
  );


const MODEL_ID =
  URL_PARAMS.get("modelId") ||
  "roman001";


const GROUP_ID =
  URL_PARAMS.get("groupId") ||
  "group2";


/* =========================================================
   2. STATE
   ========================================================= */

/*
  Map:

  key = nombre normalizado

  value = {
    name: "John",
    amount: 25
  }

  Esto permite que:

  John + $20
  John + $10

  termine siendo:

  John = $30
*/

const penalties =
  new Map();


/* =========================================================
   3. WEBSOCKET STATE
   ========================================================= */

let ws = null;

let reconnectTimeout = null;

let heartbeatInterval = null;


/* =========================================================
   4. DOM
   ========================================================= */

const penaltyWidget =
  document.getElementById(
    "penalty-widget"
  );


const penaltyPaper =
  document.getElementById(
    "penalty-paper"
  );


const penaltyList =
  document.getElementById(
    "penalty-list"
  );


const penaltyEmpty =
  document.getElementById(
    "penalty-empty"
  );


const penaltyTotal =
  document.getElementById(
    "penalty-total"
  );


const penaltySummary =
  document.getElementById(
    "penalty-summary"
  );


const connectionDot =
  document.getElementById(
    "connection-dot"
  );


const connectionStatus =
  document.getElementById(
    "connection-status"
  );


/* =========================================================
   5. NORMALIZAR NOMBRE
   ========================================================= */

function normalizeName(
  name
) {

  return String(
    name || ""
  )
    .trim()
    .replace(
      /\s+/g,
      " "
    );

}


/* =========================================================
   6. KEY DE SPENDER
   ========================================================= */

/*
  Los nombres son case-insensitive.

  JOHN
  John
  john

  se consideran la misma persona.
*/

function getNameKey(
  name
) {

  return normalizeName(
    name
  ).toLowerCase();

}


/* =========================================================
   7. NORMALIZAR MONTO
   ========================================================= */

function normalizeAmount(
  amount
) {

  if (
    typeof amount ===
    "number"
  ) {

    return Number.isFinite(
      amount
    )
      ? amount
      : 0;

  }


  const clean =
    String(
      amount ?? ""
    )
      .replace(
        /[^0-9.-]/g,
        ""
      );


  const parsed =
    Number(clean);


  return Number.isFinite(
    parsed
  )
    ? parsed
    : 0;

}


/* =========================================================
   8. FORMATO DE DINERO
   ========================================================= */

function formatMoney(
  amount
) {

  const safeAmount =
    Number.isFinite(
      Number(amount)
    )
      ? Number(amount)
      : 0;


  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  ).format(
    safeAmount
  );

}


/* =========================================================
   9. AGREGAR / SUMAR MULTA
   ========================================================= */

function addPenalty(
  name,
  amount
) {

  const cleanName =
    normalizeName(
      name
    );


  const cleanAmount =
    normalizeAmount(
      amount
    );


  if (!cleanName) {

    console.warn(
      "[PENALTY LIST] Nombre inválido."
    );

    return;

  }


  if (
    !Number.isFinite(
      cleanAmount
    ) ||
    cleanAmount <= 0
  ) {

    console.warn(
      "[PENALTY LIST] Monto inválido:",
      amount
    );

    return;

  }


  const key =
    getNameKey(
      cleanName
    );


  const existing =
    penalties.get(
      key
    );


  /* =====================================================
     YA EXISTE
     SUMAMOS EL NUEVO MONTO
  ====================================================== */

  if (existing) {

    existing.amount +=
      cleanAmount;


    /*
      Conservamos el nombre original
      pero actualizamos el Map.
    */

    penalties.set(
      key,
      existing
    );


    console.log(
      `[PENALTY LIST] ${existing.name} +${cleanAmount} → ${existing.amount}`
    );


  } else {

    /* ===================================================
       NUEVO SPENDER
    ==================================================== */

    penalties.set(
      key,
      {
        name:
          cleanName,

        amount:
          cleanAmount
      }
    );


    console.log(
      `[PENALTY LIST] Added ${cleanName}:`,
      cleanAmount
    );

  }


  renderPenaltyList();


  triggerPaperUpdate();

}


/* =========================================================
   10. ELIMINAR SPENDER
   ========================================================= */

/*
  Se utiliza cuando el spender
  pagó completamente la multa.
*/

function removePenalty(
  name
) {

  const cleanName =
    normalizeName(
      name
    );


  if (!cleanName) {

    return;

  }


  const key =
    getNameKey(
      cleanName
    );


  const existing =
    penalties.get(
      key
    );


  if (!existing) {

    console.warn(
      "[PENALTY LIST] No se encontró:",
      cleanName
    );

    return;

  }


  penalties.delete(
    key
  );


  console.log(
    "[PENALTY LIST] Paid / Removed:",
    existing.name
  );


  renderPenaltyList();


  triggerPaperUpdate();

}


/* =========================================================
   11. LIMPIAR TODA LA LISTA
   ========================================================= */

function clearPenalties() {

  penalties.clear();


  renderPenaltyList();


  triggerPaperUpdate();


  console.log(
    "[PENALTY LIST] List cleared"
  );

}


/* =========================================================
   12. TOTAL PENDIENTE
   ========================================================= */

function calculateTotal() {

  let total = 0;


  penalties.forEach(
    (penalty) => {

      total +=
        Number(
          penalty.amount
        ) || 0;

    }
  );


  return total;

}


/* =========================================================
   13. RENDER LIST
   ========================================================= */

function renderPenaltyList() {

  if (
    !penaltyList
  ) {

    return;

  }


  penaltyList.innerHTML =
    "";


  const entries =
    Array.from(
      penalties.values()
    );


  /* =====================================================
     EMPTY STATE
  ====================================================== */

  if (
    entries.length === 0
  ) {

    if (
      penaltyEmpty
    ) {

      penaltyEmpty.style.display =
        "flex";

    }


    if (
      penaltySummary
    ) {

      penaltySummary.classList.add(
        "is-empty"
      );

    }


    updateTotal();


    return;

  }


  if (
    penaltyEmpty
  ) {

    penaltyEmpty.style.display =
      "none";

  }


  if (
    penaltySummary
  ) {

    penaltySummary.classList.remove(
      "is-empty"
    );

  }


  /* =====================================================
     ROWS
  ====================================================== */

  entries.forEach(
    (
      penalty,
      index
    ) => {

      const row =
        createPenaltyRow(
          penalty,
          index
        );


      penaltyList.appendChild(
        row
      );

    }
  );


  updateTotal();

}


/* =========================================================
   14. CREAR FILA
   ========================================================= */

function createPenaltyRow(
  penalty,
  index
) {

  const row =
    document.createElement(
      "div"
    );


  row.className =
    "penalty-row";


  row.dataset.index =
    String(index);


  /* =====================================================
     LEFT
  ====================================================== */

  const left =
    document.createElement(
      "div"
    );


  left.className =
    "penalty-person";


  /* =====================================================
     MARKER
  ====================================================== */

  const marker =
    document.createElement(
      "span"
    );


  marker.className =
    "penalty-marker";


  /* =====================================================
     POSITION NUMBER
  ====================================================== */

  const number =
    document.createElement(
      "span"
    );


  number.className =
    "penalty-number";


  number.textContent =
    String(
      index + 1
    ).padStart(
      2,
      "0"
    );


  /* =====================================================
     NAME
  ====================================================== */

  const name =
    document.createElement(
      "span"
    );


  name.className =
    "penalty-name";


  name.textContent =
    penalty.name;


  left.append(
    marker,
    number,
    name
  );


  /* =====================================================
     AMOUNT
  ====================================================== */

  const amount =
    document.createElement(
      "div"
    );


  amount.className =
    "penalty-amount";


  amount.textContent =
    formatMoney(
      penalty.amount
    );


  /* =====================================================
     APPEND
  ====================================================== */

  row.append(
    left,
    amount
  );


  return row;

}


/* =========================================================
   15. UPDATE TOTAL
   ========================================================= */

function updateTotal() {

  if (!penaltyTotal) {

    return;

  }


  const total =
    calculateTotal();


  penaltyTotal.textContent =
    formatMoney(
      total
    );

}


/* =========================================================
   16. ANIMACIÓN DE ACTUALIZACIÓN
   ========================================================= */

function triggerPaperUpdate() {

  if (!penaltyPaper) {

    return;

  }


  penaltyPaper.classList.remove(
    "paper-update"
  );


  void penaltyPaper.offsetWidth;


  penaltyPaper.classList.add(
    "paper-update"
  );


  setTimeout(
    () => {

      penaltyPaper.classList.remove(
        "paper-update"
      );

    },
    350
  );

}


/* =========================================================
   17. CONNECTION STATE
   ========================================================= */

function setConnectionState(
  online
) {

  if (
    !penaltyWidget
  ) {

    return;

  }


  if (online) {

    penaltyWidget.classList.add(
      "is-online"
    );


    if (
      connectionStatus
    ) {

      connectionStatus.textContent =
        "ONLINE";

    }


  } else {

    penaltyWidget.classList.remove(
      "is-online"
    );


    if (
      connectionStatus
    ) {

      connectionStatus.textContent =
        "OFFLINE";

    }

  }

}


/* =========================================================
   18. WEBSOCKET BASE
   ========================================================= */

function getWSBase() {

  return window.location.origin.replace(
    /^http/,
    "ws"
  );

}


/* =========================================================
   19. CONNECT WEBSOCKET
   ========================================================= */

function connectWS() {

  const WS_BASE =
    getWSBase();


  const url =
    `${WS_BASE}/` +
    `?modelId=${encodeURIComponent(
      MODEL_ID
    )}` +
    `&groupId=${encodeURIComponent(
      GROUP_ID
    )}`;


  console.log(
    "[PENALTY LIST WS] connecting to",
    url
  );


  try {

    ws =
      new WebSocket(
        url
      );


  } catch (error) {

    console.error(
      "[PENALTY LIST WS] Could not create connection:",
      error
    );


    setConnectionState(
      false
    );


    scheduleReconnect();


    return;

  }


  /* =====================================================
     OPEN
  ====================================================== */

  ws.onopen =
    () => {

      console.log(
        `[PENALTY LIST WS] CONNECTED → ${MODEL_ID}:${GROUP_ID}`
      );


      setConnectionState(
        true
      );


      if (
        reconnectTimeout
      ) {

        clearTimeout(
          reconnectTimeout
        );


        reconnectTimeout =
          null;

      }


      startHeartbeat();

    };


  /* =====================================================
     MESSAGE
  ====================================================== */

  ws.onmessage =
    (event) => {

      let data;


      try {

        data =
          JSON.parse(
            event.data ||
            "{}"
          );


      } catch {

        console.warn(
          "[PENALTY LIST WS] Invalid message:",
          event.data
        );


        return;

      }


      /*
        Heartbeat
      */

      if (
        data.type ===
        "pong"
      ) {

        return;

      }


      console.log(
        "[PENALTY LIST WS] EVENT:",
        data.type,
        data.payload || {}
      );


      handleMessage(
        data
      );

    };


  /* =====================================================
     ERROR
  ====================================================== */

  ws.onerror =
    (error) => {

      console.error(
        "[PENALTY LIST WS] ERROR",
        error
      );


      setConnectionState(
        false
      );


      try {

        ws.close();

      } catch {}

    };


  /* =====================================================
     CLOSE
  ====================================================== */

  ws.onclose =
    (event) => {

      console.log(
        "[PENALTY LIST WS] CLOSED",
        event.code,
        event.reason
      );


      setConnectionState(
        false
      );


      stopHeartbeat();


      scheduleReconnect();

    };

}


/* =========================================================
   20. HANDLE EVENTS
   ========================================================= */

function handleMessage(
  data
) {

  if (!data) {

    return;

  }


  /* =====================================================
     ADD / SUM PENALTY

     payload:

     {
       name: "John",
       amount: 25
     }
  ====================================================== */

  if (
    data.type ===
    "penaltyAdd"
  ) {

    const name =
      data.payload?.name;


    const amount =
      data.payload?.amount;


    console.log(
      "[PENALTY LIST] penaltyAdd:",
      name,
      amount
    );


    addPenalty(
      name,
      amount
    );


    return;

  }


  /* =====================================================
     PAID / REMOVE

     payload:

     {
       name: "John"
     }
  ====================================================== */

  if (
    data.type ===
    "penaltyRemove"
  ) {

    const name =
      data.payload?.name;


    console.log(
      "[PENALTY LIST] penaltyRemove:",
      name
    );


    removePenalty(
      name
    );


    return;

  }


  /* =====================================================
     CLEAR ALL
  ====================================================== */

  if (
    data.type ===
    "penaltyClear"
  ) {

    console.log(
      "[PENALTY LIST] penaltyClear"
    );


    clearPenalties();


    return;

  }


  /*
    IMPORTANTE:

    NO reaccionamos al evento genérico:

    "clear"

    porque Group 2 ya utiliza "clear"
    para limpiar el MVP.

    Así evitamos que limpiar Tips
    también borre esta lista.
  */

}


/* =========================================================
   21. RECONNECT
   ========================================================= */

function scheduleReconnect() {

  if (
    reconnectTimeout
  ) {

    return;

  }


  console.log(
    "[PENALTY LIST WS] reconnecting in 3 seconds..."
  );


  reconnectTimeout =
    setTimeout(
      () => {

        reconnectTimeout =
          null;


        connectWS();

      },
      3000
    );

}


/* =========================================================
   22. HEARTBEAT
   ========================================================= */

function startHeartbeat() {

  stopHeartbeat();


  heartbeatInterval =
    setInterval(
      () => {

        if (
          !ws ||
          ws.readyState !==
            WebSocket.OPEN
        ) {

          return;

        }


        try {

          ws.send(
            JSON.stringify({
              type: "ping",
              ts: Date.now()
            })
          );


        } catch (error) {

          console.log(
            "[PENALTY LIST WS] Heartbeat error:",
            error
          );

        }

      },
      30000
    );

}


/* =========================================================
   23. STOP HEARTBEAT
   ========================================================= */

function stopHeartbeat() {

  if (
    heartbeatInterval
  ) {

    clearInterval(
      heartbeatInterval
    );


    heartbeatInterval =
      null;

  }

}


/* =========================================================
   24. INITIALIZE
   ========================================================= */

function initializeWidget() {

  console.log(
    "[PENALTY LIST] Initialized"
  );


  console.log(
    "[PENALTY LIST] MODEL_ID:",
    MODEL_ID
  );


  console.log(
    "[PENALTY LIST] GROUP_ID:",
    GROUP_ID
  );


  /*
    Estado inicial.
  */

  renderPenaltyList();


  setConnectionState(
    false
  );


  /*
    WebSocket.
  */

  connectWS();

}


/* =========================================================
   25. START
   ========================================================= */

initializeWidget();