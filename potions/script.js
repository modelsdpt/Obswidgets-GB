/* =========================================================
   CHRISTMAS POTIONS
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
   2. POTION CONFIG
   ========================================================= */

const POTION_CONFIG = {

  white: {
    label: "WHITE POTION",
    color: "#ffffff",
    particleColor: "#ffffff"
  },

  red: {
    label: "RED POTION",
    color: "#d92f3a",
    particleColor: "#ff4d5a"
  },

  green: {
    label: "GREEN POTION",
    color: "#2fc76d",
    particleColor: "#42df82"
  }

};


/* =========================================================
   3. STATE
   ========================================================= */

let ws = null;

let reconnectTimeout = null;

let heartbeatInterval = null;

let potionBusy = false;

let animationTimers = [];


/* =========================================================
   4. DOM
   ========================================================= */

const potionWidget =
  document.getElementById(
    "potion-widget"
  );


const milestoneResult =
  document.getElementById(
    "milestone-result"
  );


const milestoneCard =
  document.getElementById(
    "milestone-card"
  );


const milestoneLabel =
  document.getElementById(
    "milestone-label"
  );


const milestonePotionName =
  document.getElementById(
    "milestone-potion-name"
  );


const milestoneAmount =
  document.getElementById(
    "milestone-amount"
  );


const milestoneAction =
  document.getElementById(
    "milestone-action"
  );


const magicParticles =
  document.getElementById(
    "magic-particles"
  );


const connectionStatus =
  document.getElementById(
    "connection-status"
  );


const potionAppearSound =
  document.getElementById(
    "potionAppearSound"
  );


const milestoneSound =
  document.getElementById(
    "milestoneSound"
  );


/* =========================================================
   5. GET POTION
   ========================================================= */

function getPotionElement(
  potion
) {

  return document.querySelector(
    `[data-potion="${potion}"]`
  );

}


/* =========================================================
   6. VALIDATE POTION
   ========================================================= */

function isValidPotion(
  potion
) {

  return [
    "white",
    "red",
    "green"
  ].includes(
    potion
  );

}


/* =========================================================
   7. CLEAR TIMERS
   ========================================================= */

function clearAnimationTimers() {

  animationTimers.forEach(
    (timer) => {

      clearTimeout(
        timer
      );

    }
  );


  animationTimers = [];

}


/* =========================================================
   8. ADD TIMER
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
   9. RESET POTIONS
   ========================================================= */

function resetPotionVisuals() {

  document
    .querySelectorAll(
      ".potion-container"
    )
    .forEach(
      (element) => {

        element.classList.remove(
          "is-visible",
          "is-active",
          "is-hiding"
        );


        element.setAttribute(
          "aria-hidden",
          "true"
        );

      }
    );

}


/* =========================================================
   10. HIDE RESULT
   ========================================================= */

function hideResult() {

  if (!milestoneResult) {

    return;

  }


  milestoneResult.classList.remove(
    "is-visible"
  );


  milestoneResult.setAttribute(
    "aria-hidden",
    "true"
  );

}


/* =========================================================
   11. OPEN POTION
   ========================================================= */

function openPotion(
  potion,
  action
) {

  potion =
    String(
      potion || ""
    )
      .trim()
      .toLowerCase();


  action =
    String(
      action || ""
    )
      .trim();


  /* =====================================================
     VALIDATE
  ====================================================== */

  if (
    !isValidPotion(
      potion
    )
  ) {

    console.warn(
      "[POTIONS] Invalid potion:",
      potion
    );

    return;

  }


  if (!action) {

    console.warn(
      "[POTIONS] Empty action."
    );

    return;

  }


  /*
    Si hay una animación activa,
    la reemplazamos por la nueva.

    Así no tienes que esperar para
    activar otra poción.
  */

  if (potionBusy) {

    clearAnimationTimers();

    resetPotionVisuals();

    hideResult();

    if (magicParticles) {

      magicParticles.innerHTML = "";

    }

  }


  potionBusy = true;


  const potionElement =
    getPotionElement(
      potion
    );


  const config =
    POTION_CONFIG[
      potion
    ];


  if (
    !potionElement ||
    !config
  ) {

    console.error(
      "[POTIONS] Potion element not found:",
      potion
    );

    potionBusy = false;

    return;

  }


  console.log(
    "[POTIONS] Opening:",
    potion,
    "Action:",
    action
  );


  /* =====================================================
     RESET PREVIOUS
  ====================================================== */

  resetPotionVisuals();

  hideResult();


  /* =====================================================
     SHOW POTION
  ====================================================== */

  potionElement.classList.add(
    "is-visible"
  );


  potionElement.setAttribute(
    "aria-hidden",
    "false"
  );


  createParticles(
    potion,
    20
  );


  playSound(
    potionAppearSound
  );


  /* =====================================================
     ACTIVATE POTION
  ====================================================== */

  addAnimationTimer(
    () => {

      potionElement.classList.add(
        "is-active"
      );


      createParticles(
        potion,
        35
      );

    },
    600
  );


  /* =====================================================
     SHOW ACTION
  ====================================================== */

  addAnimationTimer(
    () => {

      showAction(
        potion,
        action
      );


      playSound(
        milestoneSound
      );


      createParticles(
        potion,
        55
      );

    },
    1000
  );


  /* =====================================================
     BEGIN HIDE
  ====================================================== */

  addAnimationTimer(
    () => {

      hideResult();


      potionElement.classList.remove(
        "is-active"
      );


      potionElement.classList.add(
        "is-hiding"
      );

    },
    8500
  );


  /* =====================================================
     FULL RESET
  ====================================================== */

  addAnimationTimer(
    () => {

      resetPotionVisuals();


      potionBusy = false;


      console.log(
        "[POTIONS] Animation finished."
      );

    },
    9200
  );

}


/* =========================================================
   12. SHOW ACTION
   ========================================================= */

function showAction(
  potion,
  action
) {

  if (
    !milestoneResult ||
    !milestoneCard ||
    !milestoneAction
  ) {

    console.error(
      "[POTIONS] Result elements not found."
    );

    return;

  }


  const config =
    POTION_CONFIG[
      potion
    ];


  /* =====================================================
     REMOVE PREVIOUS COLOR
  ====================================================== */

  milestoneCard.classList.remove(
    "milestone-white",
    "milestone-red",
    "milestone-green"
  );


  /* =====================================================
     ADD CURRENT COLOR
  ====================================================== */

  milestoneCard.classList.add(
    `milestone-${potion}`
  );


  /* =====================================================
     LABEL
  ====================================================== */

  if (
    milestoneLabel
  ) {

    milestoneLabel.textContent =
      "POTION ACTIVATED";

  }


  /* =====================================================
     POTION NAME
  ====================================================== */

  if (
    milestonePotionName
  ) {

    milestonePotionName.textContent =
      config.label;

  }


  /* =====================================================
     AMOUNT

     Ya no usamos monto.
     Lo ocultamos.
  ====================================================== */

  if (
    milestoneAmount
  ) {

    milestoneAmount.textContent =
      "";

    milestoneAmount.style.display =
      "none";

  }


  /* =====================================================
     ACTION FROM PANEL
  ====================================================== */

  milestoneAction.textContent =
    action;


  /* =====================================================
     FORCE CSS ANIMATION
  ====================================================== */

  milestoneResult.classList.remove(
    "is-visible"
  );


  void milestoneResult.offsetWidth;


  milestoneResult.classList.add(
    "is-visible"
  );


  milestoneResult.setAttribute(
    "aria-hidden",
    "false"
  );


  console.log(
    `[POTIONS] ${config.label} → ${action}`
  );

}


/* =========================================================
   13. PARTICLES
   ========================================================= */

function createParticles(
  potion,
  amount = 30
) {

  if (
    !magicParticles
  ) {

    return;

  }


  const config =
    POTION_CONFIG[
      potion
    ];


  if (!config) {

    return;

  }


  const total =
    Math.max(
      1,
      Math.min(
        Number(amount) || 1,
        100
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
      "magic-particle";


    /*
      White Potion obtiene algunos
      efectos tipo nieve.
    */

    if (
      potion === "white" &&
      Math.random() < 0.45
    ) {

      particle.classList.add(
        "snow"
      );

    }


    /*
      Nacen cerca de la poción.
    */

    particle.style.left =
      `${
        44 +
        Math.random() *
        12
      }%`;


    particle.style.top =
      `${
        62 +
        Math.random() *
        14
      }%`;


    const x =
      (
        Math.random() -
        0.5
      ) * 750;


    const y =
      (
        Math.random() -
        0.65
      ) * 650;


    const rotation =
      (
        Math.random() -
        0.5
      ) * 720;


    const size =
      4 +
      Math.random() *
      9;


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
      `${rotation}deg`
    );


    particle.style.setProperty(
      "--particle-color",
      config.particleColor
    );


    particle.style.animationDuration =
      `${
        0.9 +
        Math.random() *
        0.9
      }s`;


    magicParticles.appendChild(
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
   14. PLAY SOUND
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
      "[POTIONS] Audio error:",
      error
    );

  }

}


/* =========================================================
   15. CONNECTION STATE
   ========================================================= */

function setConnectionState(
  online
) {

  if (!potionWidget) {

    return;

  }


  if (online) {

    potionWidget.classList.add(
      "is-online"
    );


    if (
      connectionStatus
    ) {

      connectionStatus.textContent =
        "ONLINE";

    }


  } else {

    potionWidget.classList.remove(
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
   16. WEBSOCKET BASE
   ========================================================= */

function getWSBase() {

  return window.location.origin.replace(
    /^http/,
    "ws"
  );

}


/* =========================================================
   17. CONNECT WEBSOCKET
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
    "[POTIONS WS] connecting to",
    url
  );


  try {

    ws =
      new WebSocket(
        url
      );


  } catch (error) {

    console.error(
      "[POTIONS WS] Could not connect:",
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
        `[POTIONS WS] CONNECTED → ${MODEL_ID}:${GROUP_ID}`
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
          "[POTIONS WS] Invalid message:",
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
        "[POTIONS WS] EVENT:",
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
        "[POTIONS WS] ERROR:",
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
        "[POTIONS WS] CLOSED:",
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
   18. HANDLE EVENTS
   ========================================================= */

function handleMessage(
  data
) {

  if (!data) {

    return;

  }


  /* =====================================================
     POTION TRIGGER

     Panel sends:

     {
       type: "potionTrigger",

       payload: {
         potion: "white",
         action: "Besos para todos"
       }
     }
  ====================================================== */

  if (
    data.type ===
    "potionTrigger"
  ) {

    const potion =
      String(
        data.payload?.potion ||
        ""
      )
        .trim()
        .toLowerCase();


    const action =
      String(
        data.payload?.action ||
        ""
      )
        .trim();


    console.log(
      "[POTIONS] potionTrigger:",
      potion,
      action
    );


    openPotion(
      potion,
      action
    );


    return;

  }


  /* =====================================================
     RESET
  ====================================================== */

  if (
    data.type ===
    "potionReset"
  ) {

    console.log(
      "[POTIONS] potionReset received"
    );


    resetWidget();


    return;

  }

}


/* =========================================================
   19. RESET WIDGET
   ========================================================= */

function resetWidget() {

  clearAnimationTimers();


  potionBusy =
    false;


  resetPotionVisuals();


  hideResult();


  if (
    magicParticles
  ) {

    magicParticles.innerHTML =
      "";

  }


  console.log(
    "[POTIONS] Widget reset"
  );

}


/* =========================================================
   20. RECONNECT
   ========================================================= */

function scheduleReconnect() {

  if (
    reconnectTimeout
  ) {

    return;

  }


  console.log(
    "[POTIONS WS] reconnecting in 3 seconds..."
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
   21. HEARTBEAT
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
            "[POTIONS WS] Heartbeat error:",
            error
          );

        }

      },
      30000
    );

}


/* =========================================================
   22. STOP HEARTBEAT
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
   23. INITIALIZE
   ========================================================= */

function initializeWidget() {

  console.log(
    "[POTIONS] Widget initialized"
  );


  console.log(
    "[POTIONS] MODEL_ID:",
    MODEL_ID
  );


  console.log(
    "[POTIONS] GROUP_ID:",
    GROUP_ID
  );


  /*
    Muy importante:

    absolutamente ninguna poción
    aparece al cargar OBS.
  */

  resetPotionVisuals();


  hideResult();


  setConnectionState(
    false
  );


  connectWS();

}


/* =========================================================
   24. START
   ========================================================= */

initializeWidget();