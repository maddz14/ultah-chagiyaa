/**
 * LAUBLOOM DEMO CLONE - INTERACTIVE ROMANTIC GIFT FOR UMMAH & ZULL
 * Stage 1: 2x2 Sliding Heart Puzzle
 * Stage 2: Scattered Flowers -> Heart Outline Formation -> Dedication Text ("untuk Ummah / DARI ZULL") -> Bottom-to-Top Flower Curtain
 * Stage 3: "Dunia kecil kita" 3D Translucent Heart & Smooth Rotating 3D Carousel Orbit
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================
  // 1. AUDIO & SOUND FX SYNTHESIS ENGINE
  // ==========================================================
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const bgAudio = document.getElementById('bgAudio');
  if (bgAudio) {
    bgAudio.src = 'assets/collab_song.mp3';
    bgAudio.load();
  }
  let audioContext = null;
  let isPlayingAudio = false;
  let synthBgmInterval = null;

  function initAudioContext() {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioContext = new AudioContextClass();
      }
    }
    if (audioContext && audioContext.state === 'suspended') {
      audioContext.resume();
    }
  }

  function toggleAudio() {
    initAudioContext();
    isPlayingAudio = !isPlayingAudio;
    
    if (isPlayingAudio) {
      audioToggleBtn.classList.add('playing');
      bgAudio.volume = 0.7;
      bgAudio.play().catch((err) => {
        console.log("Audio play allowed on user action:", err);
      });
      if (document.getElementById('vinylDisc')) {
        document.getElementById('vinylDisc').classList.add('spinning');
      }
      if (document.getElementById('spotifyPlayIcon')) {
        document.getElementById('spotifyPlayIcon').className = 'fa-solid fa-pause';
      }
    } else {
      audioToggleBtn.classList.remove('playing');
      bgAudio.pause();
      if (document.getElementById('vinylDisc')) {
        document.getElementById('vinylDisc').classList.remove('spinning');
      }
      if (document.getElementById('spotifyPlayIcon')) {
        document.getElementById('spotifyPlayIcon').className = 'fa-solid fa-play';
      }
    }
  }

  audioToggleBtn.addEventListener('click', toggleAudio);

  const enableAudioOnce = () => {
    initAudioContext();
    window.removeEventListener('click', enableAudioOnce);
    window.removeEventListener('touchstart', enableAudioOnce);
  };
  window.addEventListener('click', enableAudioOnce);
  window.addEventListener('touchstart', enableAudioOnce);


  // ==========================================================
  // 1.5. SOUND FX ENGINE (playSoundFx helper)
  // ==========================================================
  function playSoundFx(type) {
    try {
      if (!audioContext) {
        const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtxClass) return;
        audioContext = new AudioCtxClass();
      }
      if (audioContext.state === 'suspended') audioContext.resume();

      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.connect(gain);
      gain.connect(audioContext.destination);

      const now = audioContext.currentTime;

      if (type === 'pop') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.08);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'slide') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.1);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'win') {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
          const o2 = audioContext.createOscillator();
          const g2 = audioContext.createGain();
          o2.connect(g2); g2.connect(audioContext.destination);
          o2.type = 'sine';
          o2.frequency.setValueAtTime(freq, now + i * 0.12);
          g2.gain.setValueAtTime(0.15, now + i * 0.12);
          g2.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.2);
          o2.start(now + i * 0.12);
          o2.stop(now + i * 0.12 + 0.2);
        });
        return;
      } else if (type === 'bloom') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.3);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    } catch (e) {
      // Silently fail if AudioContext not available
    }
  }

  // ==========================================================
  // 2. STAGE 1: 2x2 SLIDING HEART PUZZLE
  // ==========================================================
  const puzzleBoard = document.getElementById('puzzleBoard');
  const puzzleTitle = document.getElementById('puzzleTitle');
  const puzzleSubtitle = document.getElementById('puzzleSubtitle');
  const btnPreviewImage = document.getElementById('btnPreviewImage');
  const btnQuickSolve = document.getElementById('btnQuickSolve');

  const GRID_SIZE = 2;
  let tilesState = [0, 1, 2, 3];
  const EMPTY_INDEX = 3;
  let isPuzzleSolved = false;

  function initPuzzle() {
    isPuzzleSolved = false;
    puzzleBoard.innerHTML = '';
    puzzleBoard.classList.remove('solved');

    for (let i = 0; i < 4; i++) {
      const tile = document.createElement('div');
      tile.className = `puzzle-tile tile-${i}`;
      tile.dataset.tileId = i;
      
      const row = Math.floor(i / GRID_SIZE);
      const col = i % GRID_SIZE;
      tile.style.backgroundPosition = `${col * 100}% ${row * 100}%`;

      if (i === EMPTY_INDEX) {
        tile.classList.add('tile-empty');
      }

      tile.addEventListener('click', () => onTileClick(i));
      puzzleBoard.appendChild(tile);
    }

    shufflePuzzle();
    renderTiles();
  }

  function shufflePuzzle() {
    tilesState = [0, 1, 2, 3];
    let emptyPos = 3;
    for (let i = 0; i < 6; i++) {
      const validNeighbors = getNeighbors(emptyPos);
      const randomNeighbor = validNeighbors[Math.floor(Math.random() * validNeighbors.length)];
      const temp = tilesState[emptyPos];
      tilesState[emptyPos] = tilesState[randomNeighbor];
      tilesState[randomNeighbor] = temp;
      emptyPos = randomNeighbor;
    }

    if (checkSolved()) {
      const neighbor = getNeighbors(emptyPos)[0];
      const temp = tilesState[emptyPos];
      tilesState[emptyPos] = tilesState[neighbor];
      tilesState[neighbor] = temp;
    }
  }

  function getNeighbors(pos) {
    const row = Math.floor(pos / GRID_SIZE);
    const col = pos % GRID_SIZE;
    const neighbors = [];
    if (row > 0) neighbors.push(pos - GRID_SIZE);
    if (row < GRID_SIZE - 1) neighbors.push(pos + GRID_SIZE);
    if (col > 0) neighbors.push(pos - 1);
    if (col < GRID_SIZE - 1) neighbors.push(pos + 1);
    return neighbors;
  }

  function renderTiles() {
    tilesState.forEach((tileId, currentPos) => {
      const el = puzzleBoard.querySelector(`.tile-${tileId}`);
      if (el) {
        const row = Math.floor(currentPos / GRID_SIZE);
        const col = currentPos % GRID_SIZE;
        el.style.transform = `translate(${col * 100}%, ${row * 100}%)`;
      }
    });
  }

  function onTileClick(tileId) {
    if (isPuzzleSolved) return;
    const currentPos = tilesState.indexOf(tileId);
    const emptyPos = tilesState.indexOf(EMPTY_INDEX);

    const neighbors = getNeighbors(emptyPos);
    if (neighbors.includes(currentPos)) {
      tilesState[emptyPos] = tileId;
      tilesState[currentPos] = EMPTY_INDEX;
      playSoundFx('slide');
      renderTiles();

      if (checkSolved()) {
        onPuzzleWin();
      }
    }
  }

  function checkSolved() {
    for (let i = 0; i < 4; i++) {
      if (tilesState[i] !== i) return false;
    }
    return true;
  }

  function onPuzzleWin() {
    isPuzzleSolved = true;
    puzzleBoard.classList.add('solved');
    playSoundFx('win');

    puzzleTitle.textContent = "wah sayangku hebat bangett yaa!";
    puzzleTitle.style.color = "#d33852";
    puzzleSubtitle.textContent = "Hati ini kini sudah utuh dan siap mekar untukmu ✨";

    if (!isPlayingAudio) {
      toggleAudio();
    }

    triggerConfettiSparkles();

    setTimeout(() => {
      transitionToStage2();
    }, 2200);
  }

  btnQuickSolve.addEventListener('click', () => {
    tilesState = [0, 1, 2, 3];
    renderTiles();
    onPuzzleWin();
  });

  initPuzzle();


  // ==========================================================
  // 3. STAGE 2: SCATTERED FLOWERS -> HEART OUTLINE -> DEDICATION -> BOTTOM-TO-TOP CURTAIN
  // ==========================================================
  const stagePuzzle = document.getElementById('stagePuzzle');
  const stageFlowerBloom = document.getElementById('stageFlowerBloom');
  const flowerScatterContainer = document.getElementById('flowerScatterContainer');
  const heartCenterText = document.getElementById('heartCenterText');
  const flowerBottomCurtain = document.getElementById('flowerBottomCurtain');
  const stageUniverse = document.getElementById('stageUniverse');
  const btnSkipStage2 = document.getElementById('btnSkipStage2');

  let stage2Timer1 = null;
  let stage2Timer2 = null;
  let stage2Timer3 = null;
  let stage2Timer4 = null;

  function transitionToStage2() {
    stagePuzzle.classList.remove('stage-active');
    stagePuzzle.classList.add('stage-hidden');

    stageFlowerBloom.classList.remove('stage-hidden');
    stageFlowerBloom.classList.add('stage-active');

    playSoundFx('bloom');
    startSparklesCanvas();

    createScatteredFlowersAndAnimateToHeart();
  }

  // Skip button handler
  if (btnSkipStage2) {
    btnSkipStage2.addEventListener('click', () => {
      clearTimeout(stage2Timer1);
      clearTimeout(stage2Timer2);
      clearTimeout(stage2Timer3);
      clearTimeout(stage2Timer4);
      transitionToStage3();
    });
  }

  function createScatteredFlowersAndAnimateToHeart() {
    flowerScatterContainer.innerHTML = '';
    heartCenterText.classList.remove('text-visible');
    flowerBottomCurtain.classList.remove('curtain-rising', 'curtain-open-part');

    const flowerImages = [
      'assets/flower_dahlia.jpg',
      'assets/flower_daisy.jpg',
      'assets/red_dahlia.jpg',
      'assets/white_gerbera.jpg',
      'assets/red_ranunculus.jpg'
    ];

    const totalFlowers = 22;
    const windowW = window.innerWidth || document.documentElement.clientWidth || 800;
    const windowH = window.innerHeight || document.documentElement.clientHeight || 600;
    const centerX = windowW / 2;
    const centerY = windowH / 2;
    
    const scaleFactor = Math.min(windowW, windowH) * 0.021;
    const flowerElements = [];

    // 1. Initial Scattered Positions across the screen (Screenshot 4)
    for (let i = 0; i < totalFlowers; i++) {
      const flower = document.createElement('div');
      flower.className = 'flower-scatter-item';
      
      const img = document.createElement('img');
      img.src = flowerImages[i % flowerImages.length];
      img.alt = 'Bunga Cantik';
      flower.appendChild(img);
      
      const size = 44 + (i % 5) * 4;
      flower.style.width = `${size}px`;
      flower.style.height = `${size}px`;

      // Spread naturally across the viewport
      const margin = 50;
      const randX = margin + Math.random() * (windowW - margin * 2);
      const randY = margin + Math.random() * (windowH - margin * 2);
      const randRot = (i * 47) % 360;

      flower.style.left = `${randX}px`;
      flower.style.top = `${randY}px`;
      flower.style.transform = `translate(-50%, -50%) scale(1) rotate(${randRot}deg)`;
      flower.style.opacity = '1';

      flowerScatterContainer.appendChild(flower);
      flowerElements.push({ el: flower, index: i });
    }

    // 2. Step 2: Animate flowers to glide smoothly and form Heart Shape (Screenshot 3)
    stage2Timer1 = setTimeout(() => {
      flowerElements.forEach((item) => {
        const i = item.index;
        const t = (i / totalFlowers) * (2 * Math.PI) - Math.PI / 2;
        
        // Parametric Heart Formula
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));

        const heartX = centerX + x * scaleFactor;
        const heartY = centerY + y * scaleFactor - 15;
        const finalRot = ((i * 37) % 50) - 25;

        item.el.style.left = `${heartX}px`;
        item.el.style.top = `${heartY}px`;
        item.el.style.transform = `translate(-50%, -50%) scale(1) rotate(${finalRot}deg)`;
      });

      // 3. Step 3: Inside the heart, fade in "untuk Ummah / DARI ZULL"
      stage2Timer2 = setTimeout(() => {
        heartCenterText.classList.add('text-visible');
        playSoundFx('pop');
      }, 1200);

      // 4. Step 4: Bottom-to-top flower curtain rises (Screenshot 2)
      stage2Timer3 = setTimeout(() => {
        flowerBottomCurtain.classList.add('curtain-rising');
        playSoundFx('bloom');

        // 5. Step 5: Curtain opens / reveals Stage 3 ("Dunia kecil kita")
        stage2Timer4 = setTimeout(() => {
          flowerBottomCurtain.classList.add('curtain-open-part');
          transitionToStage3();
        }, 1800);
      }, 4200);

    }, 1200);
  }


  // ==========================================================
  // 4. STAGE 3: 3D ROTATING ORBIT CAROUSEL & 3D CRYSTAL HEART
  // ==========================================================
  const orbitCarouselTrack = document.getElementById('orbitCarouselTrack');
  const carouselItems = Array.from(document.querySelectorAll('.carousel-item'));
  const totalItems = carouselItems.length;

  let carouselAngle = Math.PI / 2; // Start with first item in FRONT (sin = 1)
  let targetAngle = null;
  let isRotatingAuto = true;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartAngle = 0;

  function transitionToStage3() {
    stageFlowerBloom.classList.remove('stage-active');
    stageFlowerBloom.classList.add('stage-hidden');

    stageUniverse.classList.remove('stage-hidden');
    stageUniverse.classList.add('stage-active');

    initStarsCanvas();
    initFloatingPetalsCanvas();
    startCarouselLoop();
  }

  function initFloatingPetalsCanvas() {
    const canvas = document.getElementById('floatingPetalsCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const petals = [];
    const colors = ['#60a5fa', '#93c5fd', '#3b82f6', '#e6b87d', '#f472b6'];

    for (let i = 0; i < 28; i++) {
      petals.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 4 + 2,
        speedY: Math.random() * 0.4 + 0.2,
        speedX: Math.random() * 0.3 - 0.15,
        alpha: Math.random() * 0.6 + 0.3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02
      });
    }

    function renderPetals() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      petals.forEach(p => {
        p.y -= p.speedY;
        p.x += Math.sin(p.y * 0.01) * 0.5;
        p.rotation += p.rotSpeed;

        if (p.y < -20) {
          p.y = canvas.height + 20;
          p.x = Math.random() * canvas.width;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      requestAnimationFrame(renderPetals);
    }
    renderPetals();
  }

  // Interactive Cursor Sparkle Trail (Glow on Move)
  let lastSparkleTime = 0;
  function createCursorSparkle(x, y) {
    const now = Date.now();
    if (now - lastSparkleTime < 50) return;
    lastSparkleTime = now;

    const sparkle = document.createElement('div');
    sparkle.style.position = 'fixed';
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    sparkle.style.width = '6px';
    sparkle.style.height = '6px';
    sparkle.style.borderRadius = '50%';
    sparkle.style.backgroundColor = Math.random() > 0.5 ? '#93c5fd' : '#e6b87d';
    sparkle.style.boxShadow = '0 0 10px #60a5fa';
    sparkle.style.pointerEvents = 'none';
    sparkle.style.zIndex = '99999';

    sparkle.animate([
      { transform: 'translate(-50%, -50%) scale(1.2)', opacity: 1 },
      { transform: `translate(-50%, ${15 + Math.random() * 20}px) scale(0)`, opacity: 0 }
    ], {
      duration: 600,
      easing: 'ease-out',
      fill: 'forwards'
    });

    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 650);
  }

  window.addEventListener('mousemove', (e) => {
    createCursorSparkle(e.clientX, e.clientY);
  });

  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      createCursorSparkle(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });  function updateCarouselPositions() {
    const items = Array.from(document.querySelectorAll('.carousel-item'));
    const total = items.length;
    const isMobile = window.innerWidth < 600;
    const radiusX = isMobile ? 185 : 350;
    const radiusY = isMobile ? 80 : 135;
    const radiusZ = isMobile ? 90 : 140;

    items.forEach((item, index) => {
      const theta = carouselAngle + (index * (2 * Math.PI / total));
      
      const cosVal = Math.cos(theta);
      const sinVal = Math.sin(theta);

      const x = cosVal * radiusX;
      const y = sinVal * radiusY;
      const z = sinVal * radiusZ;

      // Depth factor: 0 = back/top, 1 = front/bottom
      const factor = (sinVal + 1) / 2;

      // Scale: back items smaller, front items larger
      const scale = 0.76 + factor * 0.40;

      // Opacity: back items dimmer, front items bright
      const opacity = 0.60 + factor * 0.40;

      // z-index: ALL items start at 200 (way above background heart at z-index 1)
      const zIndex = 200 + Math.round(factor * 50);

      if (sinVal > 0.7) {
        item.classList.add('item-front');
      } else {
        item.classList.remove('item-front');
      }

      item.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(2)})`;
      item.style.opacity = opacity.toFixed(2);
      item.style.zIndex = zIndex;
    });
  }

  function startCarouselLoop() {
    function loop() {
      if (stageUniverse.classList.contains('stage-active')) {
        if (isRotatingAuto) {
          carouselAngle += 0.005;
        }
        updateCarouselPositions();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // Delegated Click handler - ALL carousel items guaranteed 100% clickable
  if (orbitCarouselTrack) {
    orbitCarouselTrack.addEventListener('click', (e) => {
      const targetItem = e.target.closest('.carousel-item');
      if (targetItem) {
        e.stopPropagation();
        playSoundFx('pop');
        handleNodeClick(targetItem.id);
      }
    });
  }

  // Individual item bindings for redundancy
  document.querySelectorAll('.carousel-item').forEach((item) => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      playSoundFx('pop');
      handleNodeClick(item.id);
    });
  });


  // ==========================================================
  // 5. MODALS & INTERACTIVE NODES HANDLERS
  // ==========================================================
  const modalPreview = document.getElementById('modalPreview');
  const modalPhoto = document.getElementById('modalPhoto');
  const modalLetter = document.getElementById('modalLetter');
  const modalSpotify = document.getElementById('modalSpotify');
  const modalBouquet = document.getElementById('modalBouquet');
  const modalYoutube = document.getElementById('modalYoutube');
  const modalCustomizer = document.getElementById('modalCustomizer');

  // Preview Button (Stage 1)
  if (btnPreviewImage) {
    btnPreviewImage.addEventListener('click', () => {
      playSoundFx('pop');
      openModal(modalPreview);
    });
  }
  if (document.getElementById('btnClosePreview')) {
    document.getElementById('btnClosePreview').addEventListener('click', () => closeModal(modalPreview));
  }

  function handleNodeClick(nodeId) {
    if (nodeId === 'nodePhoto1') {
      document.getElementById('modalPhotoImg').src = 'assets/photo1.jpg';
      document.getElementById('modalPhotoTitle').textContent = 'Senyuman Terindah Ummah ✨';
      document.getElementById('modalPhotoCaption').textContent = '"Setiap kali melihat senyum manismu, dunia terasa begitu teduh dan damai bagaikan langit biru."';
      document.getElementById('modalPhotoDate').textContent = 'Untuk Khairo Ummah Dalimunthe 💙';
      openModal(document.getElementById('modalPhoto'));
    } else if (nodeId === 'nodePhoto2') {
      document.getElementById('modalPhotoImg').src = 'assets/photo2.jpg';
      document.getElementById('modalPhotoTitle').textContent = 'Bersama Ummah Selamanya 💙';
      document.getElementById('modalPhotoCaption').textContent = '"Di antara miliaran bintang di langit, kamu adalah satu-satunya yang paling bersinar di hatiku, Ummah."';
      document.getElementById('modalPhotoDate').textContent = 'Khairo Ummah Dalimunthe & Zull 💙';
      openModal(document.getElementById('modalPhoto'));
    } else if (nodeId === 'nodePhoto3') {
      document.getElementById('modalPhotoImg').src = 'assets/photo3.jpg';
      document.getElementById('modalPhotoTitle').textContent = 'Momen Indah Berdua 🎨';
      document.getElementById('modalPhotoCaption').textContent = '"Langkah demi langkah yang kita lewati bersama membuat setiap kenangan terasa abadi."';
      document.getElementById('modalPhotoDate').textContent = 'Khairo Ummah & Zull ✨';
      openModal(document.getElementById('modalPhoto'));
    } else if (nodeId === 'nodeKolase') {
      document.getElementById('modalPhotoImg').src = 'assets/kolase.png';
      document.getElementById('modalPhotoTitle').textContent = 'Kolase Kenangan Indah ✨';
      document.getElementById('modalPhotoCaption').textContent = '"Kumpulan senyum, canda, dan kehangatan kita yang terukir manis dalam satu bingkai cinta."';
      document.getElementById('modalPhotoDate').textContent = 'Khairo Ummah Dalimunthe & Zull 💙';
      openModal(document.getElementById('modalPhoto'));
    } else if (nodeId === 'nodeLetter') {
      openModal(document.getElementById('modalLetter'));
    } else if (nodeId === 'nodeSpotify') {
      openModal(document.getElementById('modalSpotify'));
    } else if (nodeId === 'nodeBouquet') {
      openModal(document.getElementById('modalBouquet'));
    } else if (nodeId === 'nodeYoutube') {
      openModal(document.getElementById('modalYoutube'));
    } else if (nodeId === 'nodeCake') {
      openModal(document.getElementById('modalCake'));
      startPrayerAutoRotation();
      triggerFloatingBalloons();
    }
  }

  if (document.getElementById('btnClosePhoto')) document.getElementById('btnClosePhoto').addEventListener('click', () => closeModal(document.getElementById('modalPhoto')));
  if (document.getElementById('btnCloseLetter')) document.getElementById('btnCloseLetter').addEventListener('click', () => closeModal(document.getElementById('modalLetter')));
  if (document.getElementById('btnCloseSpotify')) document.getElementById('btnCloseSpotify').addEventListener('click', () => closeModal(document.getElementById('modalSpotify')));
  if (document.getElementById('btnCloseBouquet')) document.getElementById('btnCloseBouquet').addEventListener('click', () => closeModal(document.getElementById('modalBouquet')));
  if (document.getElementById('btnCloseCake')) document.getElementById('btnCloseCake').addEventListener('click', () => closeModal(document.getElementById('modalCake')));
  if (document.getElementById('btnCloseYoutube')) {
    document.getElementById('btnCloseYoutube').addEventListener('click', () => {
      closeModal(document.getElementById('modalYoutube'));
      stopVideoSlideshow();
    });
  }

  // Interactive Petal Game Handler inside Bouquet Modal
  const btnPickPetal = document.getElementById('btnPickPetal');
  if (btnPickPetal) {
    const petalQuotes = [
      "💙 Setiap helaian kelopak ini membawa kehangatan cinta Zull untuk Ummah.",
      "✨ Ummah adalah senyuman terindah yang menghiasi setiap hariku.",
      "🌸 Semoga bahagia dan sehat selalu ya sayangku Khairo Ummah Dalimunthe!",
      "💙 Birunya mawar ini melambangkan ketenangan jiwa yang selalu kamu berikan.",
      "✨ Zull janji akan selalu ada di samping Ummah, mendukung dan mencintaimu selamanya."
    ];
    let quoteIdx = 0;
    btnPickPetal.addEventListener('click', () => {
      playSoundFx('pop');
      triggerCakeSparkles(btnPickPetal);
      const msgBox = document.getElementById('petalMessage');
      if (msgBox) {
        msgBox.textContent = petalQuotes[quoteIdx % petalQuotes.length];
        quoteIdx++;
      }
    });
  }

  // Auto-Rotating Prayers & Wishes Slideshow for Khairo Ummah Dalimunthe
  const prayersList = [
    {
      tag: "🎂 Ucapan Spesial Birthday 💙",
      text: '"Selamat Ulang Tahun, sayangku Khairo Ummah! Terima kasih sudah lahir ke dunia ini dan menjadi bagian yang paling indah dan berarti dalam hidupku. Senyuman manismu adalah kebahagiaanku."'
    },
    {
      tag: "💙 Doa Setulus Hati ✨",
      text: '"Semoga di usiamu yang baru ini, Allah SWT selalu melimpahkan kesehatan, umur yang panjang, kebahagiaan yang tak pernah usai, dan memberi kemudahan serta keberkahan di setiap impian dan cita-citamu."'
    },
    {
      tag: "✨ Support & Janji Abadi 🤝",
      text: '"Ingat ya sayang, kapan pun kamu lelah, butuh teman cerita, atau tempat bersandar, Zull akan selalu ada di sampingmu. Mendukungmu, menggenggam tanganmu erat-erat, dan mencintaimu selamanya."'
    },
    {
      tag: "🌸 Doa Kebahagiaan & Kedamaian 🌸",
      text: '"Semoga harimu senantiasa dipenuhi gelak tawa, kedamaian hati yang teduh seindah langit biru, dan didekatkan dengan segala kebaikan di setiap langkahmu."'
    },
    {
      tag: "💙 Ungkapan Cinta Dari Zull 💙",
      text: '"Di antara miliaran bintang di semesta, kamu adalah satu-satunya yang paling bersinar terang di hatiku, Ummah. I love you so much!"'
    }
  ];

  let currentPrayerIdx = 0;
  let prayerTimer = null;

  function rotatePrayerSlide(nextIdx) {
    const prayerTextEl = document.getElementById('prayerText');
    const prayerTagBadgeEl = document.getElementById('prayerTagBadge');
    const dots = document.querySelectorAll('#prayerDotsContainer .dot');

    if (!prayerTextEl || !prayerTagBadgeEl) return;

    if (nextIdx !== undefined) {
      currentPrayerIdx = nextIdx;
    } else {
      currentPrayerIdx = (currentPrayerIdx + 1) % prayersList.length;
    }

    const currentData = prayersList[currentPrayerIdx];

    // Fade out transition
    prayerTextEl.style.opacity = '0';
    prayerTextEl.style.transform = 'translateY(6px)';

    setTimeout(() => {
      prayerTagBadgeEl.textContent = currentData.tag;
      prayerTextEl.textContent = currentData.text;

      prayerTextEl.style.opacity = '1';
      prayerTextEl.style.transform = 'translateY(0)';

      dots.forEach((dot, idx) => {
        if (idx === currentPrayerIdx) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }, 250);
  }

  function startPrayerAutoRotation() {
    if (prayerTimer) clearInterval(prayerTimer);
    rotatePrayerSlide(0);
    prayerTimer = setInterval(() => {
      const modalCake = document.getElementById('modalCake');
      if (modalCake && modalCake.classList.contains('modal-open')) {
        rotatePrayerSlide();
      }
    }, 3800);
  }

  const cakeWishesCard = document.getElementById('cakeWishesCard');
  if (cakeWishesCard) {
    cakeWishesCard.addEventListener('click', () => {
      playSoundFx('pop');
      rotatePrayerSlide();
    });
  }

  // Interactive Birthday Cake Touch Listener
  const interactiveCakeWrapper = document.getElementById('interactiveCakeWrapper');
  if (interactiveCakeWrapper) {
    interactiveCakeWrapper.addEventListener('click', () => {
      playSoundFx('win');
      triggerCakeSparkles(interactiveCakeWrapper);
      triggerFloatingBalloons();
      
      const flames = interactiveCakeWrapper.querySelectorAll('.candle-flame');
      flames.forEach(flame => flame.classList.toggle('lit'));
    });
  }

  function triggerCakeSparkles(targetEl) {
    const rect = targetEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 3;

    const colors = ['#60a5fa', '#93c5fd', '#e6b87d', '#fef08a', '#fff'];
    for (let i = 0; i < 35; i++) {
      const spark = document.createElement('div');
      spark.style.position = 'fixed';
      spark.style.left = `${centerX}px`;
      spark.style.top = `${centerY}px`;
      spark.style.width = '6px';
      spark.style.height = '6px';
      spark.style.borderRadius = '50%';
      spark.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      spark.style.boxShadow = '0 0 10px #60a5fa';
      spark.style.zIndex = '999999';
      spark.style.pointerEvents = 'none';

      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 120;
      const destX = Math.cos(angle) * speed;
      const destY = Math.sin(angle) * speed - 40;

      spark.animate([
        { transform: 'translate(0, 0) scale(1.4)', opacity: 1 },
        { transform: `translate(${destX}px, ${destY}px) scale(0)`, opacity: 0 }
      ], {
        duration: 900 + Math.random() * 400,
        easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
        fill: 'forwards'
      });

      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 1400);
    }
  }

  function triggerFloatingBalloons() {
    const balloonColors = ['#3b82f6', '#60a5fa', '#93c5fd', '#e6b87d', '#f472b6', '#ec4899', '#2563eb'];
    for (let i = 0; i < 15; i++) {
      setTimeout(() => {
        const balloon = document.createElement('div');
        balloon.className = 'floating-balloon';
        balloon.style.left = `${5 + Math.random() * 88}vw`;
        balloon.style.backgroundColor = balloonColors[Math.floor(Math.random() * balloonColors.length)];
        balloon.style.animationDuration = `${5.5 + Math.random() * 3.5}s`;
        document.body.appendChild(balloon);
        setTimeout(() => balloon.remove(), 9500);
      }, i * 220);
    }
  }

  // Center 3D Heart Click
  const heartCenterEl = document.getElementById('heartPlanetCenter');
  if (heartCenterEl) {
    heartCenterEl.addEventListener('click', () => {
      playSoundFx('bloom');
      triggerConfettiSparkles();
      alert("💖 Khairo Ummah Dalimunthe, pusat semesta cinta ini berdetak hanya untukmu dari Zull!");
    });
  }

  // Customizer Drawer
  document.getElementById('btnOpenCustomizer').addEventListener('click', () => {
    playSoundFx('pop');
    openModal(modalCustomizer);
  });
  document.getElementById('btnCloseCustomizer').addEventListener('click', () => closeModal(modalCustomizer));

  document.getElementById('btnSaveCustomizer').addEventListener('click', () => {
    const nameVal = document.getElementById('inputName').value.trim();
    const msgVal = document.getElementById('inputBottomMsg').value.trim();
    
    if (nameVal) {
      document.getElementById('recipientNameHeader').textContent = nameVal.toUpperCase();
      document.getElementById('guideRecipientName').textContent = nameVal + ' sayang';
    }
    if (msgVal) {
      document.querySelector('#guidePill p').innerHTML = msgVal;
    }
    
    closeModal(modalCustomizer);
    playSoundFx('win');
  });

  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal);
        if (modal === modalYoutube) stopVideoSlideshow();
      }
    });
  });

  function openModal(modalEl) {
    if (modalEl) {
      isRotatingAuto = false;
      modalEl.classList.add('modal-open');
    }
  }

  function closeModal(modalEl) {
    if (modalEl) {
      isRotatingAuto = true;
      modalEl.classList.remove('modal-open');
    }
  }

  window.handleNodeClick = handleNodeClick;
  window.openModal = openModal;
  window.closeModal = closeModal;


  // ==========================================================
  // 6. SPOTIFY & AUDIO CONTROLS (collab_song.mp3)
  // ==========================================================
  const spotifyPlayBtn = document.getElementById('spotifyPlayBtn');
  const currTimeEl = document.getElementById('currTime');
  const totalTimeEl = document.querySelector('.total-time');
  const progressBarFill = document.getElementById('progressBarFill');
  const progressBarBg = document.getElementById('progressBarBg');

  function formatTime(seconds) {
    if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  }

  if (bgAudio) {
    bgAudio.addEventListener('timeupdate', () => {
      if (bgAudio.duration) {
        const percent = (bgAudio.currentTime / bgAudio.duration) * 100;
        if (progressBarFill) progressBarFill.style.width = `${percent}%`;
        if (currTimeEl) currTimeEl.textContent = formatTime(bgAudio.currentTime);
        if (totalTimeEl) totalTimeEl.textContent = formatTime(bgAudio.duration);
      }
    });

    bgAudio.addEventListener('loadedmetadata', () => {
      if (totalTimeEl && bgAudio.duration) {
        totalTimeEl.textContent = formatTime(bgAudio.duration);
      }
    });
  }

  if (progressBarBg && bgAudio) {
    progressBarBg.addEventListener('click', (e) => {
      const rect = progressBarBg.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      if (bgAudio.duration) {
        bgAudio.currentTime = (clickX / width) * bgAudio.duration;
      }
    });
  }

  if (spotifyPlayBtn) {
    spotifyPlayBtn.addEventListener('click', () => {
      toggleAudio();
    });
  }


  // ==========================================================
  // 7. BOUQUET PETAL GAME (handled above at line ~618)
  // ==========================================================


  // ==========================================================
  // 8. YOUTUBE / VIDEO SLIDESHOW WITH ALL REAL USER PHOTOS
  // ==========================================================
  const customVideoPlayer = document.getElementById('customVideoPlayer');
  const videoPlayOverlay = document.getElementById('videoPlayOverlay');
  const videoPlayingState = document.getElementById('videoPlayingState');
  let videoInterval = null;

  const realUserPhotos = [
    'assets/photo1.jpg',
    'assets/photo2.jpg',
    'assets/photo3.jpg',
    'assets/photo4.jpg',
    'assets/photo5.jpg',
    'assets/kolase.png'
  ];

  if (customVideoPlayer) {
    customVideoPlayer.addEventListener('click', () => {
      videoPlayOverlay.style.display = 'none';
      videoPlayingState.classList.remove('hidden');
      
      const slideshowReel = videoPlayingState.querySelector('.video-slideshow-reel');
      if (slideshowReel) {
        slideshowReel.innerHTML = '';
        realUserPhotos.forEach((src, idx) => {
          const img = document.createElement('img');
          img.src = src;
          img.alt = `Slide Kenangan ${idx + 1}`;
          if (idx === 0) img.classList.add('active-slide');
          slideshowReel.appendChild(img);
        });

        const slides = slideshowReel.querySelectorAll('img');
        let slideIdx = 0;
        
        if (videoInterval) clearInterval(videoInterval);
        videoInterval = setInterval(() => {
          slides.forEach(img => img.classList.remove('active-slide'));
          slideIdx = (slideIdx + 1) % slides.length;
          slides[slideIdx].classList.add('active-slide');
        }, 2200);
      }
    });
  }

  function stopVideoSlideshow() {
    if (videoInterval) clearInterval(videoInterval);
    videoPlayOverlay.style.display = 'flex';
    videoPlayingState.classList.add('hidden');
  }


  // ==========================================================
  // 9. STARS & CONFETTI PARTICLES
  // ==========================================================
  function initStarsCanvas() {
    const canvas = document.getElementById('starsCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const stars = [];
    for (let i = 0; i < 90; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5 + 0.5,
        alpha: Math.random(),
        speed: Math.random() * 0.02 + 0.005,
        twinkle: Math.random() * Math.PI
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(star => {
        star.twinkle += star.speed;
        const currentAlpha = 0.3 + 0.7 * Math.abs(Math.sin(star.twinkle));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 230, 240, ${currentAlpha})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  function startSparklesCanvas() {
    const canvas = document.getElementById('bloomSparklesCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 300,
        y: canvas.height / 2 + (Math.random() - 0.5) * 300,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2 - 1,
        size: Math.random() * 3 + 1,
        alpha: 1,
        color: Math.random() > 0.5 ? '#e6b87d' : '#e88fa2'
      });
    }

    function renderSparkles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.012;
        if (p.alpha > 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
      if (particles.some(p => p.alpha > 0)) {
        requestAnimationFrame(renderSparkles);
      }
    }
    renderSparkles();
  }

  function triggerConfettiSparkles() {
    const colors = ['#3b82f6, #93c5fd, #e6b87d, #fff'];
    for (let i = 0; i < 30; i++) {
      const conf = document.createElement('div');
      conf.style.position = 'fixed';
      conf.style.left = '50%';
      conf.style.top = '50%';
      conf.style.width = '8px';
      conf.style.height = '8px';
      conf.style.borderRadius = '50%';
      conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      conf.style.zIndex = '9999';
      conf.style.pointerEvents = 'none';
      
      const destX = (Math.random() - 0.5) * 400;
      const destY = (Math.random() - 0.5) * 400;
      
      conf.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${destX}px, ${destY}px) scale(0)`, opacity: 0 }
      ], {
        duration: 1000 + Math.random() * 500,
        easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
        fill: 'forwards'
      });

      document.body.appendChild(conf);
      setTimeout(() => conf.remove(), 1600);
    }
  }

});
