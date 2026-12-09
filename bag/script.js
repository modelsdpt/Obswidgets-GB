/* =========================================================
   CHRISTMAS MYSTERY BAG
   PANEL 1 / GROUP 1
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
  "group1";


/* =========================================================
   2. GOLDEN TICKET CHANCE
   ========================================================= */

/*
  0.02 = 2%

  NO depende de la cantidad de acciones.

  Cada vez que abras la bolsa:

  98% → acción normal
   2% → GOLDEN TICKET
*/

const GOLDEN_TICKET_CHANCE =
  0.02;


/* =========================================================
   3. BAG ACTIONS

   ================================================
   AQUÍ ES DONDE AGREGAS TODAS TUS ACCIONES
   ================================================

   Cada acción debe escribirse:

   "entre comillas",

   separada por coma.

   Puedes agregar tantas como quieras.
   ========================================================= */

const BAG_ACTIONS = [

  "Pegging session 40s",

  "Show Feet 40s",

  "CBT TASK 30s",

  "CUSTOM PIC FOR YOU",

  "Cupon 30$ OFF on Content",

  "Facesitting 45s",

  "BLOWJOB 45s",

  "Worship Strap On 45s",

  "Custom for 45s",

  "JOI 45s",

  "Cockrate 45s",

  "YOU ARE A BADY BOY, WIN A COAL",


  /*
    =====================================================
    EJEMPLOS PARA AGREGAR MÁS:

    "Dance for 1 minute",

    "Send three kisses",

    "Do your favorite pose",

    "Tell an embarrassing story",

    "Choose someone from chat and compliment them",

    "Do a challenge chosen by chat",

    "Truth or Dare",

    "Do a special penalty",

    =====================================================
  */

];


/* =========================================================
   4. STATE
   ========================================================= */

let ws =
  null;


let reconnectTimeout =
  null;


let heartbeatInterval =
  null;


/*
  Evita abrir la bolsa dos veces
  simultáneamente.
*/

let bagBusy =
  false;


/*
  Timers de animación.
*/

let animationTimers =
  [];


/*
  Última acción.

  La usamos para intentar evitar
  que salga exactamente la misma
  dos veces seguidas.
*/

let lastAction =
  null;


/* =========================================================
   5. DOM
   ========================================================= */

const bagWidget =
  document.getElementById(
    "bag-widget"
  );


const bagArea =
  document.getElementById(
    "bag-area"
  );


const mysteryBag =
  document.getElementById(
    "mystery-bag"
  );


const bagResult =
  document.getElementById(
    "bag-result"
  );


const resultCard =
  document.getElementById(
    "result-card"
  );


const resultType =
  document.getElementById(
    "result-type"
  );


const resultIcon =
  document.getElementById(
    "result-icon"
  );


const resultLabel =
  document.getElementById(
    "result-label"
  );


const resultText =
  document.getElementById(
    "result-text"
  );


const goldenTicketOverlay =
  document.getElementById(
    "golden-ticket-overlay"
  );


const goldenTicket =
  document.getElementById(
    "golden-ticket"
  );


const particlesContainer =
  document.getElementById(
    "bag-particles"
  );


const connectionStatus =
  document.getElementById(
    "connection-status"
  );


const bagOpenSound =
  document.getElementById(
    "bagOpenSound"
  );


const bagRewardSound =
  document.getElementById(
    "bagRewardSound"
  );


const goldenTicketSound =
  document.getElementById(
    "goldenTicketSound"
  );


/* =========================================================
   6. RANDOM NUMBER
   ========================================================= */

/*
  Generamos un número entre:

  0
  y
  0.999999...

  Intentamos usar crypto para obtener
  mejor aleatoriedad.

  Si no está disponible,
  usamos Math.random().
*/

function randomFloat() {

  if (
    window.crypto &&
    window.crypto.getRandomValues
  ) {

    const values =
      new Uint32Array(
        1
      );


    window.crypto.getRandomValues(
      values
    );


    return (
      values[0] /
      4294967296
    );

  }


  return Math.random();

}


/* =========================================================
   7. GOLDEN TICKET ROLL
   ========================================================= */

function rollGoldenTicket() {

  const roll =
    randomFloat();


  const isGolden =
    roll <
    GOLDEN_TICKET_CHANCE;


  console.log(
    "[BAG] Golden roll:",
    roll,
    "Golden:",
    isGolden
  );


  return isGolden;

}


/* =========================================================
   8. RANDOM ACTION
   ========================================================= */

function getRandomAction() {

  if (
    !Array.isArray(
      BAG_ACTIONS
    ) ||
    BAG_ACTIONS.length === 0
  ) {

    return (
      "No actions configured"
    );

  }


  /*
    Solo existe una acción.
  */

  if (
    BAG_ACTIONS.length === 1
  ) {

    lastAction =
      BAG_ACTIONS[0];


    return BAG_ACTIONS[0];

  }


  /*
    Intentamos evitar repetir
    inmediatamente la última.
  */

  let selected =
    null;


  let attempts =
    0;


  do {

    const index =
      Math.floor(
        randomFloat() *
        BAG_ACTIONS.length
      );


    selected =
      BAG_ACTIONS[
        index
      ];


    attempts += 1;


  } while (

    selected ===
      lastAction &&

    attempts <
      20

  );


  lastAction =
    selected;


  return selected;

}


/* =========================================================
   9. CLEAR ANIMATION TIMERS
   ========================================================= */

function clearAnimationTimers() {

  animationTimers.forEach(
    (timer) => {

      clearTimeout(
        timer
      );

    }
  );


  animationTimers =
    [];

}


/* =========================================================
   10. ADD ANIMATION TIMER
   ========================================================= */

function addAnimationTimer(
  callback,
  delay
) {

  const timer =
    setTimeout(
      callback,
      delay
    );


  animationTimers.push(
    timer
  );


  return timer;

}


/* =========================================================
   11. RESET BAG VISUALS
   ========================================================= */

function resetBagVisuals() {

  if (!bagArea) {

    return;

  }


  bagArea.classList.remove(
    "is-selected",
    "is-opening",
    "is-open",
    "is-golden"
  );

}


/* =========================================================
   12. HIDE NORMAL RESULT
   ========================================================= */

function hideNormalResult() {

  if (!bagResult) {

    return;

  }


  bagResult.classList.remove(
    "is-visible"
  );


  bagResult.setAttribute(
    "aria-hidden",
    "true"
  );

}


/* =========================================================
   13. HIDE GOLDEN TICKET
   ========================================================= */

function hideGoldenTicket() {

  if (
    !goldenTicketOverlay
  ) {

    return;

  }


  goldenTicketOverlay.classList.remove(
    "is-visible"
  );


  goldenTicketOverlay.setAttribute(
    "aria-hidden",
    "true"
  );

}


/* =========================================================
   14. HIDE ALL RESULTS
   ========================================================= */

function hideAllResults() {

  hideNormalResult();

  hideGoldenTicket();

}


/* =========================================================
   15. OPEN BAG
   ========================================================= */

function openBag() {

  if (
    bagBusy
  ) {

    console.warn(
      "[BAG] Bag is already opening."
    );

    return;

  }


  if (!bagArea) {

    console.error(
      "[BAG] Bag area not found."
    );

    return;

  }


  bagBusy =
    true;


  clearAnimationTimers();


  hideAllResults();


  resetBagVisuals();


  /*
    IMPORTANTE:

    Primero decidimos si salió
    Golden Ticket.

    Si NO:
    seleccionamos acción normal.
  */

  const isGolden =
    rollGoldenTicket();


  const selectedAction =
    isGolden
      ? null
      : getRandomAction();


  console.log(
    "[BAG] Opening..."
  );


  if (isGolden) {

    console.log(
      "[BAG] ★ GOLDEN TICKET ★"
    );

  } else {

    console.log(
      "[BAG] Random action:",
      selectedAction
    );

  }


  /* =====================================================
     FASE 1
     BAG SELECTED
  ====================================================== */

  bagArea.classList.add(
    "is-selected"
  );


  createBagParticles(
    10,
    false
  );


  /* =====================================================
     FASE 2
     SHAKE
  ====================================================== */

  addAnimationTimer(
    () => {

      bagArea.classList.remove(
        "is-selected"
      );


      bagArea.classList.add(
        "is-opening"
      );


      playSound(
        bagOpenSound
      );

    },
    400
  );


  /* =====================================================
     FASE 3
     BAG OPEN
  ====================================================== */

  addAnimationTimer(
    () => {

      bagArea.classList.remove(
        "is-opening"
      );


      bagArea.classList.add(
        "is-open"
      );


      createBagParticles(
        30,
        isGolden
      );

    },
    1100
  );


  /* =====================================================
     FASE 4
     RESULT
  ====================================================== */

  addAnimationTimer(
    () => {

      if (isGolden) {

        showGoldenTicket();

      } else {

        showNormalResult(
          selectedAction
        );

      }

    },
    1450
  );


  /* =====================================================
     FASE 5
     HIDE RESULT

     Resultado visible ~8 segundos.
  ====================================================== */

  addAnimationTimer(
    () => {

      hideAllResults();

    },
    9500
  );


  /* =====================================================
     FASE 6
     RESET BAG
  ====================================================== */

  addAnimationTimer(
    () => {

      resetBagVisuals();


      bagBusy =
        false;


      console.log(
        "[BAG] Animation finished"
      );

    },
    10200
  );

}


/* =========================================================
   16. SHOW NORMAL RESULT
   ========================================================= */

function showNormalResult(
  action
) {

  if (
    !bagResult ||
    !resultText
  ) {

    console.error(
      "[BAG] Normal result elements not found."
    );

    return;

  }


  /*
    Por seguridad ocultamos
    el Golden Ticket.
  */

  hideGoldenTicket();


  if (
    bagArea
  ) {

    bagArea.classList.remove(
      "is-golden"
    );

  }


  if (
    resultType
  ) {

    resultType.textContent =
      "MYSTERY BAG";

  }


  if (
    resultIcon
  ) {

    resultIcon.textContent =
      "★";

  }


  if (
    resultLabel
  ) {

    resultLabel.textContent =
      "YOUR TASK";

  }


  resultText.textContent =
    action;


  /*
    Reiniciamos animación CSS.
  */

  bagResult.classList.remove(
    "is-visible"
  );


  void bagResult.offsetWidth;


  bagResult.classList.add(
    "is-visible"
  );


  bagResult.setAttribute(
    "aria-hidden",
    "false"
  );


  createBagParticles(
    40,
    false
  );


  playSound(
    bagRewardSound
  );


  console.log(
    "[BAG] SHOWING ACTION:",
    action
  );

}


/* =========================================================
   17. SHOW GOLDEN TICKET
   ========================================================= */

function showGoldenTicket() {

  if (
    !goldenTicketOverlay
  ) {

    console.error(
      "[BAG] Golden Ticket overlay not found."
    );

    return;

  }


  /*
    Ocultamos resultado normal.
  */

  hideNormalResult();


  /*
    Estado especial de la bolsa.
  */

  if (
    bagArea
  ) {

    bagArea.classList.add(
      "is-golden"
    );

  }


  /*
    Reiniciamos animación.
  */

  goldenTicketOverlay.classList.remove(
    "is-visible"
  );


  void goldenTicketOverlay.offsetWidth;


  goldenTicketOverlay.classList.add(
    "is-visible"
  );


  goldenTicketOverlay.setAttribute(
    "aria-hidden",
    "false"
  );


  /*
    Muchísimas partículas doradas.
  */

  createBagParticles(
    90,
    true
  );


  playSound(
    goldenTicketSound
  );


  console.log(
    "[BAG] ★★★ GOLDEN TICKET DISPLAYED ★★★"
  );

}


/* =========================================================
   18. PARTICLES
   ========================================================= */

function createBagParticles(
  amount = 30,
  golden = false
) {

  if (
    !particlesContainer
  ) {

    return;

  }


  const total =
    Math.max(
      1,
      Math.min(
        Number(amount) || 1,
        120
      )
    );


  for (
    let i = 0;
    i < total;
    i += 1
  ) {

    const particle =
      document.createElement(
        "span"
      );


    particle.className =
      "bag-particle";


    if (golden) {

      particle.classList.add(
        "golden"
      );

    }


    /*
      Las partículas nacen cerca
      de la bolsa.
    */

    particle.style.left =
      `${
        45 +
        randomFloat() *
        10
      }%`;


    particle.style.top =
      `${
        65 +
        randomFloat() *
        10
      }%`;


    /*
      Dirección.
    */

    const x =
      (
        randomFloat() -
        0.5
      ) * 800;


    const y =
      (
        randomFloat() -
        0.7
      ) * 700;


    const rotate =
      (
        randomFloat() -
        0.5
      ) * 720;


    const size =
      golden
        ? (
            5 +
            randomFloat() *
            10
          )
        : (
            4 +
            randomFloat() *
            8
          );


    particle.style.width =
      `${size}px`;


    particle.style.height =
      `${size}px`;


    particle.style.setProperty(
      "--x",
      `${x}px`
    );


    particle.style.setProperty(
      "--y",
      `${y}px`
    );


    particle.style.setProperty(
      "--rotate",
      `${rotate}deg`
    );


    /*
      Colores normales:
      rojo / blanco / dorado.

      Golden:
      dorado.
    */

    if (!golden) {

      const normalColors = [

        "#ef4651",
        "#f4bd43",
        "#ffffff",
        "#2ac96f"

      ];


      const color =
        normalColors[
          Math.floor(
            randomFloat() *
            normalColors.length
          )
        ];


      particle.style.setProperty(
        "--particle-color",
        color
      );

    }


    particle.style.animationDuration =
      `${
        0.9 +
        randomFloat() *
        0.9
      }s`;


    particlesContainer.appendChild(
      particle
    );


    setTimeout(
      () => {

        particle.remove();

      },
      2100
    );

  }

}


/* =========================================================
   19. PLAY SOUND
   ========================================================= */

function playSound(
  audio
) {

  if (!audio) {

    return;

  }


  const source =
    audio.getAttribute(
      "src"
    );


  /*
    Actualmente el HTML tiene
    los audios preparados pero
    sin archivo.

    Si luego agregas src,
    comenzarán a reproducirse.
  */

  if (!source) {

    return;

  }


  try {

    audio.currentTime =
      0;


    audio
      .play()
      .catch(
        () => {}
      );


  } catch (error) {

    console.log(
      "[BAG] Audio error:",
      error
    );

  }

}


/* =========================================================
   20. CONNECTION STATE
   ========================================================= */

function setConnectionState(
  online
) {

  if (
    !bagWidget
  ) {

    return;

  }


  if (online) {

    bagWidget.classList.add(
      "is-online"
    );


    if (
      connectionStatus
    ) {

      connectionStatus.textContent =
        "ONLINE";

    }


  } else {

    bagWidget.classList.remove(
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
   21. WEBSOCKET BASE
   ========================================================= */

function getWSBase() {

  return window.location.origin.replace(
    /^http/,
    "ws"
  );

}


/* =========================================================
   22. CONNECT WEBSOCKET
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
    "[BAG WS] connecting to",
    url
  );


  try {

    ws =
      new WebSocket(
        url
      );


  } catch (error) {

    console.error(
      "[BAG WS] Could not create connection:",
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
        `[BAG WS] CONNECTED → ${MODEL_ID}:${GROUP_ID}`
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
          "[BAG WS] Invalid message:",
          event.data
        );


        return;

      }


      if (
        data.type ===
        "pong"
      ) {

        return;

      }


      console.log(
        "[BAG WS] EVENT:",
        data.type,
        data.payload ||
        {}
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
        "[BAG WS] ERROR:",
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
        "[BAG WS] CLOSED:",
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
   23. HANDLE EVENTS
   ========================================================= */

function handleMessage(
  data
) {

  if (!data) {

    return;

  }


  /* =====================================================
     OPEN BAG

     El panel enviará:

     type:
     "bagOpen"
  ====================================================== */

  if (
    data.type ===
    "bagOpen"
  ) {

    console.log(
      "[BAG] bagOpen received"
    );


    openBag();


    return;

  }


  /* =====================================================
     RESET BAG

     El panel enviará:

     type:
     "bagReset"
  ====================================================== */

  if (
    data.type ===
    "bagReset"
  ) {

    console.log(
      "[BAG] bagReset received"
    );


    resetWidget();


    return;

  }

}


/* =========================================================
   24. RESET WIDGET
   ========================================================= */

function resetWidget() {

  clearAnimationTimers();


  bagBusy =
    false;


  resetBagVisuals();


  hideAllResults();


  if (
    particlesContainer
  ) {

    particlesContainer.innerHTML =
      "";

  }


  console.log(
    "[BAG] Widget reset"
  );

}


/* =========================================================
   25. RECONNECT
   ========================================================= */

function scheduleReconnect() {

  if (
    reconnectTimeout
  ) {

    return;

  }


  console.log(
    "[BAG WS] reconnecting in 3 seconds..."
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
   26. HEARTBEAT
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

              type:
                "ping",

              ts:
                Date.now()

            })
          );


        } catch (error) {

          console.log(
            "[BAG WS] Heartbeat error:",
            error
          );

        }

      },
      30000
    );

}


/* =========================================================
   27. STOP HEARTBEAT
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
   28. INITIALIZE
   ========================================================= */

function initializeWidget() {

  console.log(
    "[BAG] Widget initialized"
  );


  console.log(
    "[BAG] MODEL_ID:",
    MODEL_ID
  );


  console.log(
    "[BAG] GROUP_ID:",
    GROUP_ID
  );


  console.log(
    "[BAG] Golden Ticket chance:",
    `${GOLDEN_TICKET_CHANCE * 100}%`
  );


  console.log(
    "[BAG] Actions configured:",
    BAG_ACTIONS.length
  );


  resetBagVisuals();


  hideAllResults();


  setConnectionState(
    false
  );


  connectWS();

}


/* =========================================================
   29. START
   ========================================================= */

initializeWidget();