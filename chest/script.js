/* =========================================================
   REWARD CHESTS WIDGET
   OBS OVERLAY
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


/*
  Por ahora lo dejamos en Group 2.

  También puedes cambiarlo desde URL:

  ?modelId=roman001&groupId=group1
*/

const GROUP_ID =
  URL_PARAMS.get("groupId") ||
  "group1";


/* =========================================================
   2. TASKS / REWARDS

   ================================================
   AQUÍ ES DONDE VAS A ESCRIBIR LAS TAREAS
   ================================================

   IMPORTANTE:

   Cada tarea debe ir:

   "entre comillas",

   y separada por una coma.

   EJEMPLO:

   rare: [
     "Smile for 10 seconds",
     "Send a kiss",
     "Say something sweet"
   ],

   Puedes escribirlas en español o inglés.
   ========================================================= */

const CHEST_REWARDS = {


  /* =======================================================
     COMMON CHEST

     Tareas sencillas.
     ======================================================= */

  common: [

    "Pussy Flash 10s",

    "Topless 20s",

    " Spread Ass 10s",

    "Spread Pussy 10s",

    "YOU WIN A RARE CHEST"

    /*
      AGREGA MÁS ASÍ:

      "Tu nueva tarea aquí",
      "Otra tarea aquí",
      "Otra tarea más"

    */

  ],


  /* =======================================================
     RARE CHEST

     Un poco más especiales.
     ======================================================= */

  rare: [

    "Polaroid",

    "Striptease 30s",

    "Boobsjob 20s",

    "Blowjob 30s",

    "YOU WIN AN EPIC CHEST"

    /*
      AGREGA MÁS ASÍ:

      "Smile and send a kiss",
      "Do a funny pose",
      "Dance for 20 seconds"

    */

  ],


  /* =======================================================
     EPIC CHEST

     Acciones más interesantes / difíciles.
     ======================================================= */

  epic: [

    "Mast-F 1 min" ,

    "Mast-T Riding Back (60s)",

    "Mast-T Front Back (60s)",

    "Ass + Oil (1min)",

    

    /*
      AGREGA MÁS ASÍ:

      "Complete a challenge chosen by chat",
      "Tell a secret talent",
      "Do an imitation"

    */

  ],


  /* =======================================================
     LEGENDARY CHEST

     Las tareas más difíciles o especiales.
     ======================================================= */

  legendary: [

    "Mast-T + Moan Name 3 min",

    "Live Squirt",

    "Deepthroat + MAST-T 2 min",

    "Aheagao Mast-F 2 min",

    "You WIN A RARE CHEST AND 30s BLOWJOB"

    /*
      AGREGA MÁS ASÍ:

      "Truth or Dare",
      "Complete a special challenge",
      "Do the legendary penalty"

    */

  ]

};


/* =========================================================
   3. RARITY INFORMATION
   ========================================================= */

const CHEST_CONFIG = {

  common: {

    label:
      "COMMON",

    icon:
      "◆",

    particleColor:
      "#bfc4cc"

  },


  rare: {

    label:
      "RARE",

    icon:
      "✦",

    particleColor:
      "#3b82f6"

  },


  epic: {

    label:
      "EPIC",

    icon:
      "★",

    particleColor:
      "#a855f7"

  },


  legendary: {

    label:
      "LEGENDARY",

    icon:
      "✹",

    particleColor:
      "#f5b942"

  }

};


/* =========================================================
   4. STATE
   ========================================================= */

let ws = null;

let reconnectTimeout =
  null;

let heartbeatInterval =
  null;


/*
  Evitamos ejecutar dos aperturas al mismo tiempo.
*/

let chestBusy =
  false;


/*
  Timers de animación.
*/

let animationTimers =
  [];


/*
  Guardamos la última tarea de cada cofre.

  Esto ayuda a evitar que salga exactamente
  la misma tarea dos veces seguidas.
*/

const lastRewardByChest = {

  common:
    null,

  rare:
    null,

  epic:
    null,

  legendary:
    null

};


/* =========================================================
   5. DOM
   ========================================================= */

const chestWidget =
  document.getElementById(
    "chest-widget"
  );


const rewardOverlay =
  document.getElementById(
    "reward-overlay"
  );


const rewardCard =
  document.getElementById(
    "reward-card"
  );


const rewardRarity =
  document.getElementById(
    "reward-rarity"
  );


const rewardIcon =
  document.getElementById(
    "reward-icon"
  );


const rewardTask =
  document.getElementById(
    "reward-task"
  );


const particlesContainer =
  document.getElementById(
    "particles-container"
  );


const connectionStatus =
  document.getElementById(
    "connection-status"
  );


const chestOpenSound =
  document.getElementById(
    "chestOpenSound"
  );


const rewardSound =
  document.getElementById(
    "rewardSound"
  );


/* =========================================================
   6. GET CHEST ELEMENT
   ========================================================= */

function getChestElement(
  rarity
) {

  return document.querySelector(
    `[data-chest="${rarity}"]`
  );

}


/* =========================================================
   7. VALIDATE RARITY
   ========================================================= */

function isValidRarity(
  rarity
) {

  return [

    "common",
    "rare",
    "epic",
    "legendary"

  ].includes(
    rarity
  );

}


/* =========================================================
   8. GET RANDOM TASK
   ========================================================= */

function getRandomTask(
  rarity
) {

  const rewards =
    CHEST_REWARDS[
      rarity
    ];


  if (
    !Array.isArray(
      rewards
    ) ||
    rewards.length === 0
  ) {

    return (
      "No tasks configured"
    );

  }


  /*
    Si solamente existe una tarea,
    utilizamos esa.
  */

  if (
    rewards.length === 1
  ) {

    lastRewardByChest[
      rarity
    ] =
      rewards[0];


    return rewards[0];

  }


  /*
    Seleccionamos aleatoriamente.
  */

  let selected =
    null;


  let attempts =
    0;


  do {

    const index =
      Math.floor(
        Math.random() *
        rewards.length
      );


    selected =
      rewards[
        index
      ];


    attempts += 1;


  } while (

    selected ===
      lastRewardByChest[
        rarity
      ] &&

    attempts < 15

  );


  lastRewardByChest[
    rarity
  ] =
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
   11. RESET ALL CHESTS VISUAL
   ========================================================= */

function resetChestVisuals() {

  document
    .querySelectorAll(
      ".chest-card"
    )
    .forEach(
      (chest) => {

        chest.classList.remove(
          "is-selected",
          "is-opening",
          "is-open"
        );

      }
    );

}


/* =========================================================
   12. OPEN CHEST
   ========================================================= */

function openChest(
  rarity
) {

  rarity =
    String(
      rarity || ""
    )
      .trim()
      .toLowerCase();


  if (
    !isValidRarity(
      rarity
    )
  ) {

    console.warn(
      "[CHESTS] Invalid rarity:",
      rarity
    );

    return;

  }


  /*
    Si ya existe una animación,
    no permitimos una segunda simultánea.
  */

  if (
    chestBusy
  ) {

    console.warn(
      "[CHESTS] Another chest is currently opening."
    );

    return;

  }


  const chest =
    getChestElement(
      rarity
    );


  if (!chest) {

    console.error(
      "[CHESTS] Chest not found:",
      rarity
    );

    return;

  }


  const task =
    getRandomTask(
      rarity
    );


  console.log(
    `[CHESTS] Opening ${rarity}:`,
    task
  );


  chestBusy =
    true;


  clearAnimationTimers();


  hideRewardImmediately();


  resetChestVisuals();


 /* =====================================================
   FASE 1
   SELECCIONADO
====================================================== */

chest.classList.add(
  "is-selected"
);


createParticles(
  rarity,
  8
);


/* =====================================================
   FASE 2
   SHAKE
====================================================== */

addAnimationTimer(
  () => {

    chest.classList.add(
      "is-opening"
    );


    playSound(
      chestOpenSound
    );

  },
  400
);


/* =====================================================
   FASE 3
   OPEN
====================================================== */

addAnimationTimer(
  () => {

    chest.classList.remove(
      "is-opening"
    );


    chest.classList.add(
      "is-open"
    );


    createParticles(
      rarity,

      rarity ===
        "legendary"
          ? 45
          : 25
    );

  },
  1000
);


/* =====================================================
   FASE 4
   RANDOM TASK
====================================================== */

addAnimationTimer(
  () => {

    console.log(
      "[CHESTS] RANDOM TASK SELECTED:",
      task
    );


    showReward(
      rarity,
      task
    );


    playSound(
      rewardSound
    );


    createParticles(
      rarity,

      rarity ===
        "legendary"
          ? 70
          : 40
    );

  },
  1300
);


/* =====================================================
   FASE 5
   HIDE TASK
====================================================== */

addAnimationTimer(
  () => {

    hideReward();

  },
  8500
);


/* =====================================================
   FASE 6
   RESET
====================================================== */

addAnimationTimer(
  () => {

    resetChestVisuals();


    chestBusy =
      false;


    console.log(
      "[CHESTS] Animation finished"
    );

  },
  9200
);
}


/* =========================================================
   13. SHOW REWARD
   ========================================================= */

function showReward(
  rarity,
  task
) {

  if (
    !rewardOverlay ||
    !rewardCard ||
    !rewardTask
  ) {

    console.error(
      "[CHESTS] Reward elements not found."
    );

    return;

  }


  const config =
    CHEST_CONFIG[
      rarity
    ];


  if (!config) {

    console.error(
      "[CHESTS] Reward config not found:",
      rarity
    );

    return;

  }


  console.log(
    "[CHESTS] SHOWING TASK:",
    rarity,
    task
  );


  /* =====================================================
     CLEAN PREVIOUS RARITY
  ====================================================== */

  rewardCard.classList.remove(
    "reward-common",
    "reward-rare",
    "reward-epic",
    "reward-legendary"
  );


  /* =====================================================
     APPLY CURRENT RARITY
  ====================================================== */

  rewardCard.classList.add(
    `reward-${rarity}`
  );


  /* =====================================================
     RARITY TEXT
  ====================================================== */

  if (
    rewardRarity
  ) {

    rewardRarity.textContent =
      config.label;

  }


  /* =====================================================
     ICON
  ====================================================== */

  if (
    rewardIcon
  ) {

    rewardIcon.textContent =
      config.icon;

  }


  /* =====================================================
     RANDOM TASK
  ====================================================== */

  rewardTask.textContent =
    task;


  /* =====================================================
     FORCE VISIBILITY
  ====================================================== */

  rewardOverlay.classList.remove(
    "is-visible"
  );


  void rewardOverlay.offsetWidth;


  rewardOverlay.classList.add(
    "is-visible"
  );


  rewardOverlay.setAttribute(
    "aria-hidden",
    "false"
  );


  console.log(
    `[CHESTS] ${config.label} → ${task}`
  );

}

/* =========================================================
   14. HIDE REWARD
   ========================================================= */

function hideReward() {

  if (
    !rewardOverlay
  ) {

    return;

  }


  rewardOverlay.classList.remove(
    "is-visible"
  );


  rewardOverlay.setAttribute(
    "aria-hidden",
    "true"
  );

}


/* =========================================================
   15. HIDE IMMEDIATELY
   ========================================================= */

function hideRewardImmediately() {

  hideReward();


  if (
    rewardCard
  ) {

    rewardCard.classList.remove(

      "reward-common",
      "reward-rare",
      "reward-epic",
      "reward-legendary"

    );

  }

}


/* =========================================================
   16. PARTICLES
   ========================================================= */

function createParticles(
  rarity,
  amount = 30
) {

  if (
    !particlesContainer
  ) {

    return;

  }


  const config =
    CHEST_CONFIG[
      rarity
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
      "reward-particle";


    /*
      Partículas nacen aproximadamente
      en el centro de la pantalla.
    */

    particle.style.left =
      `${45 + Math.random() * 10}%`;


    particle.style.top =
      `${42 + Math.random() * 16}%`;


    /*
      Dirección aleatoria.
    */

    const x =
      (
        Math.random() -
        0.5
      ) * 700;


    const y =
      (
        Math.random() -
        0.5
      ) * 500;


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
      "--particle-color",
      config.particleColor
    );


    particle.style.animationDuration =
      `${
        0.8 +
        Math.random() *
        0.9
      }s`;


    particlesContainer.appendChild(
      particle
    );


    setTimeout(
      () => {

        particle.remove();

      },
      1900
    );

  }

}


/* =========================================================
   17. PLAY SOUND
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
    Por ahora los audios están preparados
    pero sin archivo.

    Si luego agregamos src al HTML,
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
      "[CHESTS] Audio error:",
      error
    );

  }

}


/* =========================================================
   18. CONNECTION STATE
   ========================================================= */

function setConnectionState(
  online
) {

  if (
    !chestWidget
  ) {

    return;

  }


  if (online) {

    chestWidget.classList.add(
      "is-online"
    );


    if (
      connectionStatus
    ) {

      connectionStatus.textContent =
        "ONLINE";

    }


  } else {

    chestWidget.classList.remove(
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
   19. WEBSOCKET BASE
   ========================================================= */

function getWSBase() {

  return window.location.origin.replace(
    /^http/,
    "ws"
  );

}


/* =========================================================
   20. CONNECT WEBSOCKET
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
    "[CHESTS WS] connecting to",
    url
  );


  try {

    ws =
      new WebSocket(
        url
      );


  } catch (error) {

    console.error(
      "[CHESTS WS] Could not create connection:",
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
        `[CHESTS WS] CONNECTED → ${MODEL_ID}:${GROUP_ID}`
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
          "[CHESTS WS] Invalid message:",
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
        "[CHESTS WS] EVENT:",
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
        "[CHESTS WS] ERROR:",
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
        "[CHESTS WS] CLOSED:",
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
   21. HANDLE EVENTS
   ========================================================= */

function handleMessage(
  data
) {

  if (!data) {

    return;

  }


  /* =====================================================
     OPEN CHEST

     Evento esperado:

     type:
     "chestOpen"

     payload:

     {
       rarity: "rare"
     }

     Valores permitidos:

     common
     rare
     epic
     legendary
  ====================================================== */

  if (
    data.type ===
    "chestOpen"
  ) {

    const rarity =
      String(
        data.payload?.rarity ||
        ""
      )
        .trim()
        .toLowerCase();


    console.log(
      "[CHESTS] chestOpen:",
      rarity
    );


    openChest(
      rarity
    );


    return;

  }


  /* =====================================================
     RESET MANUAL
  ====================================================== */

  if (
    data.type ===
    "chestReset"
  ) {

    console.log(
      "[CHESTS] Reset received"
    );


    resetWidget();


    return;

  }

}


/* =========================================================
   22. RESET WIDGET
   ========================================================= */

function resetWidget() {

  clearAnimationTimers();


  chestBusy =
    false;


  resetChestVisuals();


  hideRewardImmediately();


  if (
    particlesContainer
  ) {

    particlesContainer.innerHTML =
      "";

  }


  console.log(
    "[CHESTS] Widget reset"
  );

}


/* =========================================================
   23. RECONNECT
   ========================================================= */

function scheduleReconnect() {

  if (
    reconnectTimeout
  ) {

    return;

  }


  console.log(
    "[CHESTS WS] reconnecting in 3 seconds..."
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
   24. HEARTBEAT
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
            "[CHESTS WS] Heartbeat error:",
            error
          );

        }

      },
      30000
    );

}


/* =========================================================
   25. STOP HEARTBEAT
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
   26. INITIALIZE
   ========================================================= */

function initializeWidget() {

  console.log(
    "[CHESTS] Widget initialized"
  );


  console.log(
    "[CHESTS] MODEL_ID:",
    MODEL_ID
  );


  console.log(
    "[CHESTS] GROUP_ID:",
    GROUP_ID
  );


  resetChestVisuals();


  hideRewardImmediately();


  setConnectionState(
    false
  );


  connectWS();

}


/* =========================================================
   27. START
   ========================================================= */

initializeWidget();