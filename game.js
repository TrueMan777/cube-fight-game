class CubeCollectorGame {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.player = null;
        this.collectibles = [];
        this.enemies = [];
        this.shooterEnemies = [];
        this.bomberEnemies = [];
        this.bullets = [];
        this.enemyBullets = [];
        this.bombs = [];
        this.score = 0;
        this.keys = {};
        this.mouse = { x: 0, y: 0 };
        this.gameSpeed = 0.1;
        this.gameOver = false;
        this.autoShoot = false; // Auto-shooting state
        this.autoShootForward = false; // Auto-shooting forward state
        this.lives = 3;
        this.lastShotTime = 0;
        this.shotCooldown = 200; // milliseconds
        this.playerSize = 1; // Starting size
        this.powerLevel = 1; // Power level based on cubes collected
        this.cubesEaten = 0; // Track total cubes eaten
        this.audioContext = null;
        this.sounds = {};

        this.init();
        this.initAudio();
        this.setupControls();
        this.updateLives();
        this.updatePowerDisplay();
        this.gameLoop();
    }

        initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

            // Create master gain node for volume control
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = 0.3; // Master volume at 30%
            this.masterGain.connect(this.audioContext.destination);

            console.log('Audio system initialized');
        } catch (error) {
            console.warn('Audio not supported:', error);
        }
    }

    // Generic sound synthesis function
    playSound(frequency, duration, type = 'sine', volume = 0.1, fadeOut = true) {
        if (!this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);

            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.type = type;

            gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);

            if (fadeOut) {
                gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            }

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (error) {
            console.warn('Error playing sound:', error);
        }
    }

    // Shooting sound effect
    playShootSound() {
        if (!this.audioContext) return;

        try {
            // Laser-like shooting sound
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);

            // Frequency sweep from high to low
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);
            oscillator.type = 'sawtooth';

            gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        } catch (error) {
            console.warn('Error playing shoot sound:', error);
        }
    }

    // Collection sound effect
    playCollectSound() {
        if (!this.audioContext) return;

        try {
            // Pleasant collection chime
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);

            // Frequency sweep upward
            oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(880, this.audioContext.currentTime + 0.3);
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.3);
        } catch (error) {
            console.warn('Error playing collect sound:', error);
        }
    }

    // Explosion sound effect
    playExplosionSound() {
        if (!this.audioContext) return;

        try {
            // Create noise-based explosion
            const bufferSize = this.audioContext.sampleRate * 0.5; // 0.5 seconds
            const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
            const data = buffer.getChannelData(0);

            // Generate white noise
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();

            source.buffer = buffer;
            source.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.masterGain);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1000, this.audioContext.currentTime);
            filter.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.5);

            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);

            source.start(this.audioContext.currentTime);
        } catch (error) {
            console.warn('Error playing explosion sound:', error);
        }
    }

    // Damage/hit sound effect
    playDamageSound() {
        if (!this.audioContext) return;

        try {
            // Sharp, unpleasant damage sound
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);

            oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.2);
            oscillator.type = 'square';

            gainNode.gain.setValueAtTime(0.25, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.2);
        } catch (error) {
            console.warn('Error playing damage sound:', error);
        }
    }

    // Power up sound effect
    playPowerUpSound() {
        if (!this.audioContext) return;

        try {
            // Ascending power-up chime
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);

            oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(660, this.audioContext.currentTime + 0.4);
            oscillator.type = 'triangle';

            gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.4);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.4);
        } catch (error) {
            console.warn('Error playing power up sound:', error);
        }
    }

    // Enemy shooting sound effect
    playEnemyShootSound() {
        if (!this.audioContext) return;

        try {
            // Different sound for enemy shots
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);

            oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(150, this.audioContext.currentTime + 0.15);
            oscillator.type = 'square';

            gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.15);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.15);
        } catch (error) {
            console.warn('Error playing enemy shoot sound:', error);
        }
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x001122);

        // Setup camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 10, 10);
        this.camera.lookAt(0, 0, 0);

        // Setup renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('gameArea').appendChild(this.renderer.domElement);

                // Setup lighting
        this.setupLighting();

        // Create ground
        this.createGround();

        // Create player
        this.createPlayer();

        // Create collectibles
        this.createCollectibles();

        // Create enemies
        this.createEnemies();
        this.createShooterEnemies();
        this.createBomberEnemies();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);

        // Directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 500;
        this.scene.add(directionalLight);

        // Point light for atmosphere
        const pointLight = new THREE.PointLight(0x00ffff, 0.5, 50);
        pointLight.position.set(0, 10, 0);
        this.scene.add(pointLight);
    }

    createGround() {
        const fieldSize = 75; // 50 * 1.5 = 75
        const groundGeometry = new THREE.PlaneGeometry(fieldSize, fieldSize);

        // Create grass texture
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const context = canvas.getContext('2d');

        // Create grass texture pattern
        this.createGrassTexture(context, canvas.width, canvas.height);

        const grassTexture = new THREE.CanvasTexture(canvas);
        grassTexture.wrapS = THREE.RepeatWrapping;
        grassTexture.wrapT = THREE.RepeatWrapping;
        grassTexture.repeat.set(8, 8); // Repeat texture across the field

        const groundMaterial = new THREE.MeshLambertMaterial({
            map: grassTexture,
            color: 0x88aa66, // Tint the grass texture slightly green
        });

        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Add grid helper for the larger field
        const gridHelper = new THREE.GridHelper(fieldSize, fieldSize, 0x555533, 0x444422);
        gridHelper.material.opacity = 0.3;
        gridHelper.material.transparent = true;
        this.scene.add(gridHelper);
    }

    createGrassTexture(context, width, height) {
        // Fill with base grass color
        context.fillStyle = '#2d5016';
        context.fillRect(0, 0, width, height);

        // Add grass blade patterns
        for (let i = 0; i < 1000; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const grassShade = Math.random() * 0.3 + 0.4;

            context.fillStyle = `hsl(${80 + Math.random() * 40}, ${60 + Math.random() * 30}%, ${grassShade * 100}%)`;

            // Draw small grass blade
            context.fillRect(x, y, 1 + Math.random() * 2, 2 + Math.random() * 3);
        }

        // Add some darker spots for dirt patches
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = 3 + Math.random() * 8;

            context.fillStyle = `hsl(${30 + Math.random() * 20}, ${40 + Math.random() * 20}%, ${20 + Math.random() * 15}%)`;
            context.beginPath();
            context.arc(x, y, size, 0, Math.PI * 2);
            context.fill();
        }
    }

    createPlayer() {
        const geometry = new THREE.BoxGeometry(this.playerSize, this.playerSize, this.playerSize);
        const material = new THREE.MeshPhongMaterial({
            color: 0x00ff88,
            shininess: 100,
            emissive: 0x002200
        });
        this.player = new THREE.Mesh(geometry, material);
        this.player.position.set(0, this.playerSize / 2, 0);
        this.player.castShadow = true;
        this.scene.add(this.player);
    }

    updatePlayerSize() {
        // Store current position before removing old player
        const currentPosition = {
            x: this.player.position.x,
            y: this.player.position.y,
            z: this.player.position.z
        };

        // Remove old player
        this.scene.remove(this.player);

        // Calculate new size based on cubes eaten (grows by 0.1 per cube, max 3x)
        this.playerSize = Math.min(1 + (this.cubesEaten * 0.1), 3);
        this.powerLevel = Math.floor(this.cubesEaten / 3) + 1; // Power level every 3 cubes

        // Create new player with updated size
        const geometry = new THREE.BoxGeometry(this.playerSize, this.playerSize, this.playerSize);
        const material = new THREE.MeshPhongMaterial({
            color: this.getPlayerColor(),
            shininess: 100,
            emissive: this.getPlayerEmissive()
        });
        this.player = new THREE.Mesh(geometry, material);

        // Preserve the exact position, just adjust Y for the new size
        this.player.position.set(currentPosition.x, this.playerSize / 2, currentPosition.z);
        this.player.castShadow = true;
        this.scene.add(this.player);

        // Update shooting cooldown based on player size (faster shooting as you grow)
        this.shotCooldown = Math.max(30, 200 - (this.playerSize * 50));
    }

    getPlayerColor() {
        // Color evolves from green to bright green to cyan based on size
        const hue = Math.max(0.15, 0.33 - (this.playerSize * 0.06)); // Green shifting to cyan-yellow
        const saturation = Math.min(1, 0.8 + (this.playerSize * 0.08));
        const lightness = Math.min(0.8, 0.45 + (this.playerSize * 0.08));
        return new THREE.Color().setHSL(hue, saturation, lightness);
    }

    getPlayerEmissive() {
        // Stronger glow as size increases
        const intensity = Math.min(0.4, this.playerSize * 0.08);
        const hue = Math.max(0.15, 0.33 - (this.playerSize * 0.06));
        return new THREE.Color().setHSL(hue, 1, intensity);
    }

    createCollectibles() {
        for (let i = 0; i < 15; i++) {
            const geometry = new THREE.SphereGeometry(0.3, 12, 8); // Sphere instead of cube
            const hue = Math.random();
            const material = new THREE.MeshPhongMaterial({
                color: new THREE.Color().setHSL(hue, 1, 0.6),
                shininess: 150,
                emissive: new THREE.Color().setHSL(hue, 0.8, 0.15)
            });

            const collectible = new THREE.Mesh(geometry, material);

            // Random position within bounds (expanded field)
            collectible.position.set(
                (Math.random() - 0.5) * 60, // 40 * 1.5 = 60
                0.3, // Slightly higher for spheres
                (Math.random() - 0.5) * 60
            );

            collectible.castShadow = true;
            collectible.userData = {
                originalY: collectible.position.y,
                floatSpeed: Math.random() * 0.02 + 0.01,
                rotationSpeed: Math.random() * 0.05 + 0.02,
                pulseSpeed: Math.random() * 0.03 + 0.02 // Add pulsing effect
            };

            this.collectibles.push(collectible);
            this.scene.add(collectible);
        }
    }

    createBomberEnemies() {
        for (let i = 0; i < 2; i++) { // Start with 2 bomber enemies
            this.spawnNewBomberEnemy();
        }
    }

    spawnNewBomberEnemy() {
        const geometry = new THREE.BoxGeometry(1.5, 0.8, 1.5); // Larger, flatter shape
        const material = new THREE.MeshPhongMaterial({
            color: 0x8800aa, // Purple color for distinction
            emissive: 0x220055,
            shininess: 30
        });

        const bomberEnemy = new THREE.Mesh(geometry, material);

        // Position higher up (flying)
        bomberEnemy.position.set(
            (Math.random() - 0.5) * 60,
            3.5, // Flying height
            (Math.random() - 0.5) * 60
        );

        bomberEnemy.castShadow = true;
        bomberEnemy.receiveShadow = true;

        // Add bomber-specific properties
        bomberEnemy.userData = {
            speed: 0.025 + Math.random() * 0.015, // Faster, more aggressive
            lastBombTime: Date.now() + Math.random() * 2000, // Random initial delay
            bombCooldown: 3000 + Math.random() * 1500, // 3-4.5 seconds between bombs
            type: 'bomber',
            detectionRange: 15, // How far they can detect player
            bombingRange: 8, // How close they get before bombing
            chaseMode: false // Whether actively chasing player
        };

        // Create visual indicator (rotating ring)
        this.createBomberIndicator(bomberEnemy);

        this.bomberEnemies.push(bomberEnemy);
        this.scene.add(bomberEnemy);
    }

    createBomberIndicator(bomberEnemy) {
        const indicatorGeometry = new THREE.TorusGeometry(1.2, 0.05, 6, 12);
        const indicatorMaterial = new THREE.MeshPhongMaterial({
            color: 0xffaa00, // Orange warning ring
            emissive: 0x441100,
            transparent: true,
            opacity: 0.8
        });

        const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
        indicator.position.set(0, -0.5, 0); // Below the bomber
        indicator.rotation.x = Math.PI / 2; // Horizontal ring

        bomberEnemy.add(indicator);
        bomberEnemy.userData.indicator = indicator;
    }

        updateBomberEnemies() {
        if (this.gameOver) return;

        this.bomberEnemies.forEach((bomberEnemy, index) => {
            const currentTime = Date.now();

            // Calculate distance to player
            const distanceToPlayer = bomberEnemy.position.distanceTo(this.player.position);

            // Check if player is in detection range
            if (distanceToPlayer <= bomberEnemy.userData.detectionRange) {
                bomberEnemy.userData.chaseMode = true;
            } else if (distanceToPlayer > bomberEnemy.userData.detectionRange * 1.5) {
                bomberEnemy.userData.chaseMode = false;
            }

            if (bomberEnemy.userData.chaseMode) {
                // Aggressive chase mode - fly toward player
                const direction = new THREE.Vector3()
                    .subVectors(this.player.position, bomberEnemy.position)
                    .normalize();

                // Move toward player but maintain flying height
                bomberEnemy.position.x += direction.x * bomberEnemy.userData.speed;
                bomberEnemy.position.z += direction.z * bomberEnemy.userData.speed;

                // Face the player while chasing
                bomberEnemy.lookAt(this.player.position.x, bomberEnemy.position.y, this.player.position.z);

                // Change indicator color to red when chasing
                if (bomberEnemy.userData.indicator) {
                    bomberEnemy.userData.indicator.material.color.setHex(0xff0000);
                    bomberEnemy.userData.indicator.rotation.z += 0.1; // Faster rotation when aggressive
                }
            } else {
                // Patrol mode - slower circular movement
                const time = currentTime * 0.001;
                const patrolRadius = 25;
                const angle = time * bomberEnemy.userData.speed * 0.3;

                const targetX = Math.cos(angle) * patrolRadius;
                const targetZ = Math.sin(angle) * patrolRadius;

                bomberEnemy.position.x += (targetX - bomberEnemy.position.x) * 0.01;
                bomberEnemy.position.z += (targetZ - bomberEnemy.position.z) * 0.01;

                // Slow rotation when patrolling
                bomberEnemy.rotation.y += 0.01;

                // Normal indicator color when patrolling
                if (bomberEnemy.userData.indicator) {
                    bomberEnemy.userData.indicator.material.color.setHex(0xffaa00);
                    bomberEnemy.userData.indicator.rotation.z += 0.03;
                }
            }

            // Keep within bounds
            bomberEnemy.position.x = Math.max(-35, Math.min(35, bomberEnemy.position.x));
            bomberEnemy.position.z = Math.max(-35, Math.min(35, bomberEnemy.position.z));

            // Strategic bombing - only bomb when close to player and in chase mode
            const shouldBomb = bomberEnemy.userData.chaseMode &&
                             distanceToPlayer <= bomberEnemy.userData.bombingRange &&
                             currentTime - bomberEnemy.userData.lastBombTime > bomberEnemy.userData.bombCooldown;

            if (shouldBomb) {
                this.dropBomb(bomberEnemy);
                bomberEnemy.userData.lastBombTime = currentTime;
            }
        });
    }

    dropBomb(bomberEnemy) {
        const bombGeometry = new THREE.SphereGeometry(0.2, 8, 6);
        const bombMaterial = new THREE.MeshPhongMaterial({
            color: 0xff4400,
            emissive: 0x330000,
            shininess: 100
        });

        const bomb = new THREE.Mesh(bombGeometry, bombMaterial);
        bomb.position.copy(bomberEnemy.position);
        bomb.position.y = bomberEnemy.position.y - 0.5; // Drop from bottom of bomber

        bomb.castShadow = true;

        // Add bomb properties
        bomb.userData = {
            velocity: new THREE.Vector3(0, 0, 0), // Start with no velocity
            gravity: -0.02, // Gravity acceleration
            exploded: false,
            fuseTime: 2000, // 2 seconds fuse after hitting ground
            dropTime: Date.now(),
            blastRadius: 4.0 // Explosion radius
        };

        this.bombs.push(bomb);
        this.scene.add(bomb);

        // Play bomb drop sound
        this.playBombDropSound();

        console.log('Bomb dropped!');
    }

    updateBombs() {
        if (this.gameOver) return;

        for (let i = this.bombs.length - 1; i >= 0; i--) {
            const bomb = this.bombs[i];
            const currentTime = Date.now();

            if (bomb.userData.exploded) continue;

            // Apply gravity if not on ground
            if (bomb.position.y > 0.2) {
                bomb.userData.velocity.y += bomb.userData.gravity;
                bomb.position.add(bomb.userData.velocity);

                // Rotation while falling
                bomb.rotation.x += 0.1;
                bomb.rotation.z += 0.1;
            } else {
                // Bomb hit ground
                bomb.position.y = 0.2;
                bomb.userData.velocity.y = 0;

                // Start fuse timer if just hit ground
                if (!bomb.userData.fuseStarted) {
                    bomb.userData.fuseStarted = true;
                    bomb.userData.fuseStartTime = currentTime;

                    // Create warning indicator
                    this.createBombWarning(bomb);
                }

                // Check if fuse expired
                if (currentTime - bomb.userData.fuseStartTime > bomb.userData.fuseTime) {
                    this.explodeBomb(i);
                } else {
                    // Fuse effect - pulsing red
                    const pulseIntensity = Math.sin((currentTime - bomb.userData.fuseStartTime) * 0.01) * 0.5 + 0.5;
                    bomb.material.emissive.setRGB(0.3 + pulseIntensity * 0.7, 0, 0);
                }
            }
        }
    }

    createBombWarning(bomb) {
        const warningGeometry = new THREE.RingGeometry(2, 4, 16);
        const warningMaterial = new THREE.MeshBasicMaterial({
            color: 0xff0000,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });

        const warning = new THREE.Mesh(warningGeometry, warningMaterial);
        warning.position.copy(bomb.position);
        warning.position.y = 0.1;
        warning.rotation.x = -Math.PI / 2;

        bomb.userData.warning = warning;
        this.scene.add(warning);
    }

    explodeBomb(bombIndex) {
        const bomb = this.bombs[bombIndex];
        const explosionCenter = bomb.position.clone();

        // Remove warning indicator
        if (bomb.userData.warning) {
            this.scene.remove(bomb.userData.warning);
        }

        // Check if player is in blast radius
        const distanceToPlayer = this.player.position.distanceTo(explosionCenter);
        if (distanceToPlayer <= bomb.userData.blastRadius) {
            // Player caught in explosion
            this.playDamageSound();
            this.handlePlayerCaught();
        }

        // Create explosion effect
        this.createBombExplosion(explosionCenter);

        // Play explosion sound
        this.playExplosionSound();

        // Remove bomb
        this.scene.remove(bomb);
        this.bombs.splice(bombIndex, 1);

        console.log('Bomb exploded!');
    }

    createBombExplosion(position) {
        // Create multiple explosion particles
        for (let i = 0; i < 30; i++) {
            const particleGeometry = new THREE.SphereGeometry(0.1 + Math.random() * 0.2, 4, 4);
            const particleMaterial = new THREE.MeshBasicMaterial({
                color: new THREE.Color().setHSL(0.1, 1, 0.5 + Math.random() * 0.5),
                transparent: true,
                opacity: 1
            });

            const particle = new THREE.Mesh(particleGeometry, particleMaterial);
            particle.position.copy(position);
            particle.position.y += 0.5;

            // Random velocity
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.3,
                Math.random() * 0.2,
                (Math.random() - 0.5) * 0.3
            );

            particle.userData = {
                velocity: velocity,
                life: 1.0,
                decay: 0.02 + Math.random() * 0.02
            };

            this.scene.add(particle);

            // Animate and remove particle
            const animateParticle = () => {
                particle.position.add(particle.userData.velocity);
                particle.userData.velocity.y -= 0.01; // Gravity
                particle.userData.life -= particle.userData.decay;
                particle.material.opacity = particle.userData.life;

                if (particle.userData.life > 0) {
                    requestAnimationFrame(animateParticle);
                } else {
                    this.scene.remove(particle);
                }
            };
            animateParticle();
        }

        // Create blast wave ring
        const blastGeometry = new THREE.RingGeometry(0.5, 4, 16);
        const blastMaterial = new THREE.MeshBasicMaterial({
            color: 0xff6600,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });

        const blastWave = new THREE.Mesh(blastGeometry, blastMaterial);
        blastWave.position.copy(position);
        blastWave.position.y = 0.1;
        blastWave.rotation.x = -Math.PI / 2;

        this.scene.add(blastWave);

        // Animate blast wave
        let scale = 1;
        const animateBlast = () => {
            scale += 0.1;
            blastWave.scale.setScalar(scale);
            blastWave.material.opacity *= 0.9;

            if (blastWave.material.opacity > 0.01) {
                requestAnimationFrame(animateBlast);
            } else {
                this.scene.remove(blastWave);
            }
        };
        animateBlast();
    }

    updateAutoShooting() {
        if (this.gameOver) return;

        const currentTime = Date.now();

        // Check if enough time has passed since last shot
        if (currentTime - this.lastShotTime >= this.shotCooldown) {
            // Auto-shoot towards mouse if mouse button held
            if (this.autoShoot) {
                this.shoot();
            }
            // Auto-shoot forward if spacebar held
            else if (this.autoShootForward) {
                this.shootForward();
            }
        }
    }

    // Bomb drop sound effect
    playBombDropSound() {
        if (!this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);

            // Falling whistle sound
            oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 1.0);
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 1.0);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 1.0);
        } catch (error) {
            console.warn('Error playing bomb drop sound:', error);
        }
    }

    createEnemies() {
        for (let i = 0; i < 5; i++) {
            const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
            const material = new THREE.MeshPhongMaterial({
                color: 0xff0040,
                shininess: 100,
                emissive: 0x440011
            });

            const enemy = new THREE.Mesh(geometry, material);

            // Random position within bounds, but away from player
            let position;
                    do {
            position = {
                x: (Math.random() - 0.5) * 60, // Expanded field
                y: 0.4,
                z: (Math.random() - 0.5) * 60
            };
        } while (
            Math.abs(position.x) < 5 && Math.abs(position.z) < 5
        );

            enemy.position.set(position.x, position.y, position.z);
            enemy.castShadow = true;
            enemy.userData = {
                originalY: enemy.position.y,
                floatSpeed: Math.random() * 0.015 + 0.01,
                speed: Math.random() * 0.02 + 0.03,
                lastDirection: new THREE.Vector3()
            };

            this.enemies.push(enemy);
            this.scene.add(enemy);
        }
    }

    createShooterEnemies() {
        for (let i = 0; i < 3; i++) {
            const geometry = new THREE.BoxGeometry(1.0, 1.0, 1.0);
            const material = new THREE.MeshPhongMaterial({
                color: 0xff8800,
                shininess: 100,
                emissive: 0x441100
            });

            const shooterEnemy = new THREE.Mesh(geometry, material);

            // Random position within bounds, but away from player
            let position;
                    do {
            position = {
                x: (Math.random() - 0.5) * 60, // Expanded field
                y: 0.5,
                z: (Math.random() - 0.5) * 60
            };
        } while (
            Math.abs(position.x) < 8 && Math.abs(position.z) < 8
        );

            shooterEnemy.position.set(position.x, position.y, position.z);
            shooterEnemy.castShadow = true;
            shooterEnemy.userData = {
                originalY: shooterEnemy.position.y,
                floatSpeed: Math.random() * 0.01 + 0.005,
                speed: Math.random() * 0.015 + 0.02, // Slower than red enemies
                lastShotTime: 0,
                shootCooldown: 2000 + Math.random() * 1000, // 2-3 second cooldown
                detectionRange: 12,
                shootingRange: 10
            };

            // Add visual indicator - rotating ring around the enemy
            this.createShooterIndicator(shooterEnemy);

            this.shooterEnemies.push(shooterEnemy);
            this.scene.add(shooterEnemy);
        }
    }

    createShooterIndicator(shooterEnemy) {
        const ringGeometry = new THREE.TorusGeometry(0.8, 0.1, 8, 16);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.8
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.set(0, 0.8, 0);
        ring.userData = { rotationSpeed: 0.05 };
        shooterEnemy.add(ring); // Attach to the enemy
        shooterEnemy.userData.indicator = ring;
    }

    setupControls() {
        document.addEventListener('keydown', (event) => {
            this.keys[event.code] = true;
        });

        document.addEventListener('keyup', (event) => {
            this.keys[event.code] = false;

            // Handle spacebar auto-shooting
            if (event.code === 'Space') {
                this.autoShootForward = false;
            }
        });

        // Mouse controls for shooting
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        });

                // Mouse button down/up for automatic shooting
        document.addEventListener('mousedown', (event) => {
            // Resume audio context on user interaction (required by browsers)
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }

            if (!this.gameOver && event.button === 0) { // Left mouse button
                this.autoShoot = true;
            }
        });

        document.addEventListener('mouseup', (event) => {
            if (event.button === 0) { // Left mouse button
                this.autoShoot = false;
            }
        });

        // Prevent context menu on right click
        document.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });

        // Stop auto-shooting if mouse leaves the window (prevents stuck shooting)
        document.addEventListener('mouseleave', () => {
            this.autoShoot = false;
        });

        // Stop auto-shooting if focus is lost (prevents stuck shooting)
        window.addEventListener('blur', () => {
            this.autoShoot = false;
            this.autoShootForward = false;
        });

        // Direct event listener for Shift+R restart (more reliable)
        document.addEventListener('keydown', (event) => {
            if (event.code === 'KeyR' && event.shiftKey && this.gameOver) {
                event.preventDefault();
                this.restartGame();
            }
        });

        // Space bar for automatic forward shooting - consolidated into main key handler
        // No separate event listener needed
    }

    updatePlayer() {
        if (this.gameOver) return;

        const moveSpeed = 0.15;

        if (this.keys['KeyW'] || this.keys['ArrowUp']) {
            this.player.position.z -= moveSpeed;
        }
        if (this.keys['KeyS'] || this.keys['ArrowDown']) {
            this.player.position.z += moveSpeed;
        }
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) {
            this.player.position.x -= moveSpeed;
        }
        if (this.keys['KeyD'] || this.keys['ArrowRight']) {
            this.player.position.x += moveSpeed;
        }

        // Handle spacebar shooting
        if (this.keys['Space'] && !this.gameOver) {
            if (!this.autoShootForward) {
                this.autoShootForward = true;
            }
        }

        // Note: Shift+R restart is now handled by direct event listener for better reliability

        // Keep player within bounds (expanded field)
        this.player.position.x = Math.max(-36, Math.min(36, this.player.position.x));
        this.player.position.z = Math.max(-36, Math.min(36, this.player.position.z));

        // Gentle player rotation for movement feedback
        this.player.rotation.y += 0.01;
    }

    updateCollectibles() {
        this.collectibles.forEach((collectible, index) => {
            // Floating animation
            collectible.position.y = collectible.userData.originalY +
                Math.sin(Date.now() * collectible.userData.floatSpeed) * 0.4;

            // Gentle rotation animation for spheres
            collectible.rotation.x += collectible.userData.rotationSpeed * 0.5;
            collectible.rotation.y += collectible.userData.rotationSpeed * 0.7;
            collectible.rotation.z += collectible.userData.rotationSpeed * 0.3;

            // Pulsing glow effect
            const pulseIntensity = 0.15 + Math.sin(Date.now() * collectible.userData.pulseSpeed) * 0.1;
            const hue = collectible.material.color.getHSL({}).h;
            collectible.material.emissive.setHSL(hue, 0.8, pulseIntensity);

            // Check collision with player (adjusted for player size and sphere)
            const collisionDistance = (this.playerSize / 2) + 0.35; // Slightly larger for spheres
            const distance = this.player.position.distanceTo(collectible.position);
            if (distance < collisionDistance) {
                                // Collect the sphere
                this.scene.remove(collectible);
                this.collectibles.splice(index, 1);
                this.score += 10;
                this.cubesEaten++;

                // Play collection sound
                this.playCollectSound();

                // Check if power level increased for special sound
                const oldPowerLevel = this.powerLevel;

                // Grow player and increase power
                this.updatePlayerSize();
                this.updateScore();
                this.updatePowerDisplay();

                // Play power up sound if level increased
                if (this.powerLevel > oldPowerLevel) {
                    setTimeout(() => this.playPowerUpSound(), 100);
                }

                // Create eating effect
                this.createEatingEffect(collectible.position);

                // Spawn new collectible
                this.spawnNewCollectible();
            }
        });
    }

    spawnNewCollectible() {
        const geometry = new THREE.SphereGeometry(0.3, 12, 8); // Sphere instead of cube
        const hue = Math.random();
        const material = new THREE.MeshPhongMaterial({
            color: new THREE.Color().setHSL(hue, 1, 0.6),
            shininess: 150,
            emissive: new THREE.Color().setHSL(hue, 0.8, 0.15)
        });

        const collectible = new THREE.Mesh(geometry, material);

        // Random position within bounds, but not too close to player
        let position;
        do {
            position = {
                x: (Math.random() - 0.5) * 60, // Expanded field
                y: 0.3, // Slightly higher for spheres
                z: (Math.random() - 0.5) * 60
            };
        } while (
            Math.abs(position.x - this.player.position.x) < 3 &&
            Math.abs(position.z - this.player.position.z) < 3
        );

        collectible.position.set(position.x, position.y, position.z);
        collectible.castShadow = true;
        collectible.userData = {
            originalY: collectible.position.y,
            floatSpeed: Math.random() * 0.02 + 0.01,
            rotationSpeed: Math.random() * 0.05 + 0.02,
            pulseSpeed: Math.random() * 0.03 + 0.02 // Add pulsing effect
        };

        this.collectibles.push(collectible);
        this.scene.add(collectible);
    }

    updateEnemies() {
        if (this.gameOver) return;

        this.enemies.forEach((enemy, index) => {
            // Floating animation
            enemy.position.y = enemy.userData.originalY +
                Math.sin(Date.now() * enemy.userData.floatSpeed) * 0.2;

            // AI movement toward player
            const direction = new THREE.Vector3()
                .subVectors(this.player.position, enemy.position)
                .normalize();

            // Add some randomness to movement to avoid getting stuck
            direction.x += (Math.random() - 0.5) * 0.1;
            direction.z += (Math.random() - 0.5) * 0.1;
            direction.normalize();

            // Move toward player
            enemy.position.x += direction.x * enemy.userData.speed;
            enemy.position.z += direction.z * enemy.userData.speed;

            // Keep enemies within bounds (expanded field)
            enemy.position.x = Math.max(-36, Math.min(36, enemy.position.x));
            enemy.position.z = Math.max(-36, Math.min(36, enemy.position.z));

            // Menacing rotation
            enemy.rotation.x += 0.02;
            enemy.rotation.y += 0.015;

            // Check collision with player (adjusted for player size)
            const collisionDistance = (this.playerSize / 2) + 0.4;
            const distance = this.player.position.distanceTo(enemy.position);
            if (distance < collisionDistance) {
                // Play damage sound
                this.playDamageSound();
                this.handlePlayerCaught();
                return;
            }
        });
    }

    updateShooterEnemies() {
        if (this.gameOver) return;

        this.shooterEnemies.forEach((shooterEnemy, index) => {
            // Floating animation
            shooterEnemy.position.y = shooterEnemy.userData.originalY +
                Math.sin(Date.now() * shooterEnemy.userData.floatSpeed) * 0.15;

            // Update indicator rotation
            if (shooterEnemy.userData.indicator) {
                shooterEnemy.userData.indicator.rotation.y += shooterEnemy.userData.indicator.userData.rotationSpeed;
            }

            const distanceToPlayer = shooterEnemy.position.distanceTo(this.player.position);

            // Check if player is in detection range
            if (distanceToPlayer <= shooterEnemy.userData.detectionRange) {
                // Check if player is in shooting range
                if (distanceToPlayer <= shooterEnemy.userData.shootingRange) {
                    // Stop moving and try to shoot
                    this.tryShooterEnemyShoot(shooterEnemy);

                    // Rotate to face player
                    const direction = new THREE.Vector3()
                        .subVectors(this.player.position, shooterEnemy.position)
                        .normalize();
                    shooterEnemy.lookAt(this.player.position);
                } else {
                    // Move toward player but slower than red enemies
                    const direction = new THREE.Vector3()
                        .subVectors(this.player.position, shooterEnemy.position)
                        .normalize();

                    shooterEnemy.position.x += direction.x * shooterEnemy.userData.speed;
                    shooterEnemy.position.z += direction.z * shooterEnemy.userData.speed;
                }
            }

            // Keep enemies within bounds (expanded field)
            shooterEnemy.position.x = Math.max(-36, Math.min(36, shooterEnemy.position.x));
            shooterEnemy.position.z = Math.max(-36, Math.min(36, shooterEnemy.position.z));

            // Slower rotation than red enemies
            shooterEnemy.rotation.x += 0.01;
            shooterEnemy.rotation.z += 0.008;

            // Check collision with player
            const collisionDistance = (this.playerSize / 2) + 0.5;
            if (distanceToPlayer < collisionDistance) {
                // Play damage sound
                this.playDamageSound();
                this.handlePlayerCaught();
                return;
            }
        });
    }

    tryShooterEnemyShoot(shooterEnemy) {
        const currentTime = Date.now();
        if (currentTime - shooterEnemy.userData.lastShotTime < shooterEnemy.userData.shootCooldown) {
            return; // Still in cooldown
        }

        shooterEnemy.userData.lastShotTime = currentTime;

        // Calculate direction to player
        const direction = new THREE.Vector3()
            .subVectors(this.player.position, shooterEnemy.position)
            .normalize();

                this.createEnemyBullet(shooterEnemy.position.clone(), direction);

        // Play enemy shooting sound
        this.playEnemyShootSound();

        // Create enemy muzzle flash
        this.createEnemyMuzzleFlash(shooterEnemy.position);
    }

    createEnemyBullet(position, direction) {
        const geometry = new THREE.SphereGeometry(0.08, 6, 6);
        const material = new THREE.MeshPhongMaterial({
            color: 0xff4400,
            emissive: 0x441100
        });

        const bullet = new THREE.Mesh(geometry, material);
        bullet.position.copy(position);
        bullet.position.y = 0.5;

        bullet.userData = {
            direction: direction.clone(),
            speed: 0.3, // Slower than player bullets
            life: 120
        };

        this.enemyBullets.push(bullet);
        this.scene.add(bullet);
    }

    createEnemyMuzzleFlash(position) {
        const geometry = new THREE.SphereGeometry(0.2, 6, 6);
        const material = new THREE.MeshBasicMaterial({
            color: 0xff8800,
            transparent: true,
            opacity: 0.9
        });

        const flash = new THREE.Mesh(geometry, material);
        flash.position.copy(position);
        flash.position.y = 0.5;

        this.scene.add(flash);

        // Remove flash after short time
        setTimeout(() => {
            this.scene.remove(flash);
        }, 150);
    }

    updateEnemyBullets() {
        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const bullet = this.enemyBullets[i];

            // Move bullet
            bullet.position.add(
                bullet.userData.direction.clone().multiplyScalar(bullet.userData.speed)
            );

            // Decrease life
            bullet.userData.life--;

                        // Check if bullet should be removed (expanded field)
            if (bullet.userData.life <= 0 ||
                Math.abs(bullet.position.x) > 37.5 ||
                Math.abs(bullet.position.z) > 37.5) {
                this.scene.remove(bullet);
                this.enemyBullets.splice(i, 1);
                continue;
            }

            // Check collision with player
            const collisionDistance = (this.playerSize / 2) + 0.15;
            const distance = bullet.position.distanceTo(this.player.position);

            if (distance < collisionDistance) {
                // Player hit by enemy bullet
                this.scene.remove(bullet);
                this.enemyBullets.splice(i, 1);

                // Play damage sound
                this.playDamageSound();

                this.handlePlayerCaught();
                break;
            }
        }
    }

    shoot() {
        const currentTime = Date.now();
        if (currentTime - this.lastShotTime < this.shotCooldown) {
            return; // Still in cooldown
        }

        this.lastShotTime = currentTime;

        // Create raycaster to get world position from mouse
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(this.mouse, this.camera);

        // Get intersection with ground plane
        const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const target = new THREE.Vector3();
        raycaster.ray.intersectPlane(groundPlane, target);

        // Calculate direction from player to target
        const direction = new THREE.Vector3()
            .subVectors(target, this.player.position)
            .normalize();

        this.createBullet(this.player.position.clone(), direction);
    }

    shootForward() {
        const currentTime = Date.now();
        if (currentTime - this.lastShotTime < this.shotCooldown) {
            return; // Still in cooldown
        }

        this.lastShotTime = currentTime;

        // Shoot in the direction the camera is facing
        const direction = new THREE.Vector3();
        this.camera.getWorldDirection(direction);
        direction.y = 0; // Keep bullets on ground level
        direction.normalize();

        this.createBullet(this.player.position.clone(), direction);
    }

    createEatingEffect(position) {
        // Create absorption particles
        for (let i = 0; i < 5; i++) {
            const geometry = new THREE.SphereGeometry(0.05, 4, 4);
            const material = new THREE.MeshBasicMaterial({
                color: 0x00ff88,
                transparent: true,
                opacity: 0.8
            });

            const particle = new THREE.Mesh(geometry, material);
            particle.position.copy(position);

            const direction = new THREE.Vector3()
                .subVectors(this.player.position, position)
                .normalize();

            particle.userData = {
                velocity: direction.multiplyScalar(0.3),
                life: 20
            };

            this.scene.add(particle);

            // Animate particle toward player
            const animateParticle = () => {
                particle.position.add(particle.userData.velocity);
                particle.userData.life--;
                particle.material.opacity *= 0.9;

                if (particle.userData.life > 0 && particle.material.opacity > 0.01) {
                    requestAnimationFrame(animateParticle);
                } else {
                    this.scene.remove(particle);
                }
            };

            setTimeout(() => animateParticle(), i * 100);
        }
    }

    createBullet(position, direction) {
        // Scale bullet size and power based on player size (immediate growth)
        const sizeMultiplier = this.playerSize; // 1.0 to 3.0
        const bulletSize = Math.min(0.3, 0.08 + (sizeMultiplier * 0.06));
        const bulletSpeed = Math.min(1.5, 0.4 + (sizeMultiplier * 0.25));
        const bulletLife = Math.min(180, 80 + (sizeMultiplier * 25));
        const bulletDamage = Math.max(1, Math.floor(sizeMultiplier * 2)); // Damage scales with size

        // Create multiple bullets for larger players (spread shot)
        const bulletCount = Math.min(5, Math.floor(sizeMultiplier));
        const spreadAngle = bulletCount > 1 ? 0.3 : 0; // Spread for multiple bullets

        for (let i = 0; i < bulletCount; i++) {
            const geometry = new THREE.SphereGeometry(bulletSize, 8, 8);
            const material = new THREE.MeshPhongMaterial({
                color: this.getBulletColor(),
                emissive: this.getBulletEmissive(),
                shininess: 100
            });

            const bullet = new THREE.Mesh(geometry, material);
            bullet.position.copy(position);
            bullet.position.y = this.playerSize / 2; // Match player height

            // Calculate spread direction for multiple bullets
            let bulletDirection = direction.clone();
            if (bulletCount > 1) {
                const angleOffset = ((i - (bulletCount - 1) / 2) * spreadAngle) / (bulletCount - 1);
                const cos = Math.cos(angleOffset);
                const sin = Math.sin(angleOffset);

                bulletDirection = new THREE.Vector3(
                    direction.x * cos - direction.z * sin,
                    direction.y,
                    direction.x * sin + direction.z * cos
                ).normalize();
            }

            bullet.userData = {
                direction: bulletDirection,
                speed: bulletSpeed,
                life: bulletLife,
                damage: bulletDamage
            };

                    this.bullets.push(bullet);
        this.scene.add(bullet);
    }

    // Play shooting sound
    this.playShootSound();

    // Add enhanced muzzle flash effect
    this.createMuzzleFlash();
    }

    getBulletColor() {
        // Bullet color evolves with player size
        const hue = Math.max(0.15, 0.33 - (this.playerSize * 0.04)); // Green to yellow-orange
        const saturation = Math.min(1, 0.8 + (this.playerSize * 0.1));
        const lightness = Math.min(0.7, 0.4 + (this.playerSize * 0.1));
        return new THREE.Color().setHSL(hue, saturation, lightness);
    }

    getBulletEmissive() {
        // Stronger bullet glow with larger size
        const intensity = Math.min(0.5, 0.08 + (this.playerSize * 0.12));
        const hue = Math.max(0.15, 0.33 - (this.playerSize * 0.04));
        return new THREE.Color().setHSL(hue, 1, intensity);
    }

    createMuzzleFlash() {
        // Scale muzzle flash with player size
        const flashSize = Math.min(0.8, 0.25 + (this.playerSize * 0.15));
        const flashIntensity = Math.min(1.0, 0.7 + (this.playerSize * 0.1));

        // Create multiple flash effects for larger players
        const flashCount = Math.min(3, Math.floor(this.playerSize));

        for (let i = 0; i < flashCount; i++) {
            const geometry = new THREE.SphereGeometry(flashSize * (1 - i * 0.2), 8, 8);
            const material = new THREE.MeshBasicMaterial({
                color: this.getBulletColor(),
                transparent: true,
                opacity: flashIntensity * (1 - i * 0.3)
            });

            const flash = new THREE.Mesh(geometry, material);
            flash.position.copy(this.player.position);
            flash.position.y = this.playerSize / 2;

            // Slight random offset for multiple flashes
            if (i > 0) {
                flash.position.x += (Math.random() - 0.5) * 0.3;
                flash.position.z += (Math.random() - 0.5) * 0.3;
            }

            this.scene.add(flash);

            // Remove flash after short time
            setTimeout(() => {
                this.scene.remove(flash);
            }, 100 + i * 20);
        }
    }

    updateBullets() {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];

            // Move bullet
            bullet.position.add(
                bullet.userData.direction.clone().multiplyScalar(bullet.userData.speed)
            );

            // Decrease life
            bullet.userData.life--;

                        // Check if bullet should be removed (expanded field)
            if (bullet.userData.life <= 0 ||
                Math.abs(bullet.position.x) > 37.5 ||
                Math.abs(bullet.position.z) > 37.5) {
                this.scene.remove(bullet);
                this.bullets.splice(i, 1);
                continue;
            }

                        // Check collision with red enemies
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                const distance = bullet.position.distanceTo(enemy.position);

                                if (distance < 0.8) {
                    // Hit enemy - damage based on bullet power
                    const damage = bullet.userData.damage || 1;
                    const points = 25 * damage; // More points for powerful shots

                    // Play explosion sound
                    this.playExplosionSound();

                    this.destroyEnemy(j);
                    this.scene.remove(bullet);
                    this.bullets.splice(i, 1);
                    this.score += points;
                    this.updateScore();
                    break;
                }
            }

                        // Check collision with shooter enemies
            for (let k = this.shooterEnemies.length - 1; k >= 0; k--) {
                const shooterEnemy = this.shooterEnemies[k];
                const distance = bullet.position.distanceTo(shooterEnemy.position);

                if (distance < 1.0) {
                    // Hit shooter enemy - higher points for more dangerous enemy
                    const damage = bullet.userData.damage || 1;
                    const points = 50 * damage; // Double points for shooter enemies

                    // Play explosion sound
                    this.playExplosionSound();

                    this.destroyShooterEnemy(k);
                    this.scene.remove(bullet);
                    this.bullets.splice(i, 1);
                    this.score += points;
                    this.updateScore();
                    break;
                }
            }

            // Check collision with bomber enemies (no longer immune!)
            for (let m = this.bomberEnemies.length - 1; m >= 0; m--) {
                const bomberEnemy = this.bomberEnemies[m];
                const distance = bullet.position.distanceTo(bomberEnemy.position);

                if (distance < 1.2) {
                    // Hit bomber enemy - highest points for most dangerous enemy
                    const damage = bullet.userData.damage || 1;
                    const points = 75 * damage; // Triple points for bomber enemies

                    // Play explosion sound
                    this.playExplosionSound();

                    this.destroyBomberEnemy(m);
                    this.scene.remove(bullet);
                    this.bullets.splice(i, 1);
                    this.score += points;
                    this.updateScore();
                    break;
                }
            }
        }
    }

    destroyEnemy(enemyIndex) {
        const enemy = this.enemies[enemyIndex];

        // Create explosion effect
        this.createExplosion(enemy.position);

        // Remove enemy
        this.scene.remove(enemy);
        this.enemies.splice(enemyIndex, 1);

        // Spawn new enemy after a delay
        setTimeout(() => {
            if (!this.gameOver) {
                this.spawnNewEnemy();
            }
        }, 3000);
    }

    createExplosion(position) {
        for (let i = 0; i < 8; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 4, 4);
            const material = new THREE.MeshBasicMaterial({
                color: new THREE.Color().setHSL(Math.random() * 0.1, 1, 0.5),
                transparent: true,
                opacity: 1
            });

            const particle = new THREE.Mesh(geometry, material);
            particle.position.copy(position);

            const direction = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                Math.random(),
                (Math.random() - 0.5) * 2
            ).normalize();

            particle.userData = {
                velocity: direction.multiplyScalar(Math.random() * 0.3 + 0.1),
                gravity: -0.01,
                life: 30
            };

            this.scene.add(particle);

            // Animate particle
            const animateParticle = () => {
                particle.position.add(particle.userData.velocity);
                particle.userData.velocity.y += particle.userData.gravity;
                particle.material.opacity *= 0.95;
                particle.userData.life--;

                if (particle.userData.life > 0 && particle.material.opacity > 0.01) {
                    requestAnimationFrame(animateParticle);
                } else {
                    this.scene.remove(particle);
                }
            };

            setTimeout(() => animateParticle(), i * 50);
        }
    }

    spawnNewEnemy() {
        const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
        const material = new THREE.MeshPhongMaterial({
            color: 0xff0040,
            shininess: 100,
            emissive: 0x440011
        });

        const enemy = new THREE.Mesh(geometry, material);

        // Spawn away from player
        let position;
        do {
            position = {
                x: (Math.random() - 0.5) * 60, // Expanded field
                y: 0.4,
                z: (Math.random() - 0.5) * 60
            };
        } while (
            Math.abs(position.x - this.player.position.x) < 8 &&
            Math.abs(position.z - this.player.position.z) < 8
        );

        enemy.position.set(position.x, position.y, position.z);
        enemy.castShadow = true;
        enemy.userData = {
            originalY: enemy.position.y,
            floatSpeed: Math.random() * 0.015 + 0.01,
            speed: Math.random() * 0.02 + 0.03,
            lastDirection: new THREE.Vector3()
        };

        this.enemies.push(enemy);
        this.scene.add(enemy);
    }

    destroyShooterEnemy(enemyIndex) {
        const shooterEnemy = this.shooterEnemies[enemyIndex];

        // Create explosion effect
        this.createExplosion(shooterEnemy.position);

        // Remove shooter enemy
        this.scene.remove(shooterEnemy);
        this.shooterEnemies.splice(enemyIndex, 1);

        // Spawn new shooter enemy after a delay
        setTimeout(() => {
            if (!this.gameOver) {
                this.spawnNewShooterEnemy();
            }
        }, 5000); // Longer respawn time for more dangerous enemies
    }

    destroyBomberEnemy(bomberIndex) {
        const bomberEnemy = this.bomberEnemies[bomberIndex];

        // Create explosion effect
        this.createExplosion(bomberEnemy.position);

        // Remove bomber from scene and array
        this.scene.remove(bomberEnemy);
        this.bomberEnemies.splice(bomberIndex, 1);

        // Spawn new bomber after delay
        setTimeout(() => {
            if (!this.gameOver) {
                this.spawnNewBomberEnemy();
            }
        }, 8000); // 8 seconds delay for bombers (most dangerous)
    }

    spawnNewShooterEnemy() {
        const geometry = new THREE.BoxGeometry(1.0, 1.0, 1.0);
        const material = new THREE.MeshPhongMaterial({
            color: 0xff8800,
            shininess: 100,
            emissive: 0x441100
        });

        const shooterEnemy = new THREE.Mesh(geometry, material);

        // Spawn away from player
        let position;
        do {
            position = {
                x: (Math.random() - 0.5) * 60, // Expanded field
                y: 0.5,
                z: (Math.random() - 0.5) * 60
            };
        } while (
            Math.abs(position.x - this.player.position.x) < 12 &&
            Math.abs(position.z - this.player.position.z) < 12
        );

        shooterEnemy.position.set(position.x, position.y, position.z);
        shooterEnemy.castShadow = true;
        shooterEnemy.userData = {
            originalY: shooterEnemy.position.y,
            floatSpeed: Math.random() * 0.01 + 0.005,
            speed: Math.random() * 0.015 + 0.02,
            lastShotTime: 0,
            shootCooldown: 2000 + Math.random() * 1000,
            detectionRange: 12,
            shootingRange: 10
        };

        // Add visual indicator
        this.createShooterIndicator(shooterEnemy);

        this.shooterEnemies.push(shooterEnemy);
        this.scene.add(shooterEnemy);
    }

    handlePlayerCaught() {
        this.lives--;

        if (this.lives <= 0) {
            this.gameOver = true;
            this.showGameOver();
        } else {
            // Respawn player at center with brief invincibility
            this.player.position.set(0, 0.5, 0);
            this.updateLives();

            // Flash player to show damage
            this.player.material.emissive.setHex(0xff0000);
            setTimeout(() => {
                this.player.material.emissive.setHex(0x000000);
            }, 500);
        }
    }

    showGameOver() {
        // Change player color to indicate game over
        this.player.material.color.setHex(0x666666);
        this.player.material.emissive.setHex(0x330000);

        // Update UI
        const instructions = document.getElementById('instructions');
        instructions.innerHTML = `
            <p style="color: #ff4444; font-size: 18px; font-weight: bold;">GAME OVER!</p>
            <p>Final Score: ${this.score}</p>
            <p>Press <strong>Shift+R</strong> to restart</p>
        `;
    }

    restartGame() {
                // Reset game state
        this.gameOver = false;
        this.score = 0;
        this.lives = 3;
        this.playerSize = 1;
        this.powerLevel = 1;
        this.cubesEaten = 0;
        this.shotCooldown = 200;
        this.autoShoot = false;
        this.autoShootForward = false;

        // Remove old player and create new one
        this.scene.remove(this.player);
        this.createPlayer();

                // Clear and recreate enemies
        this.enemies.forEach(enemy => this.scene.remove(enemy));
        this.enemies = [];
        this.createEnemies();

        // Clear and recreate shooter enemies
        this.shooterEnemies.forEach(shooterEnemy => this.scene.remove(shooterEnemy));
        this.shooterEnemies = [];
        this.createShooterEnemies();

        // Clear and recreate bomber enemies
        this.bomberEnemies.forEach(bomberEnemy => this.scene.remove(bomberEnemy));
        this.bomberEnemies = [];
        this.createBomberEnemies();

        // Clear and recreate collectibles
        this.collectibles.forEach(collectible => this.scene.remove(collectible));
        this.collectibles = [];
        this.createCollectibles();

        // Clear bullets
        this.bullets.forEach(bullet => this.scene.remove(bullet));
        this.bullets = [];

                // Clear enemy bullets
        this.enemyBullets.forEach(bullet => this.scene.remove(bullet));
        this.enemyBullets = [];

        // Clear bombs
        this.bombs.forEach(bomb => this.scene.remove(bomb));
        this.bombs = [];

        // Reset UI
        this.updateScore();
        this.updateLives();
        this.updatePowerDisplay();
        const instructions = document.getElementById('instructions');
        instructions.innerHTML = `
            <p>WASD or Arrow Keys to move</p>
            <p>Hold Left Mouse Button for auto-shooting at cursor</p>
            <p>Hold Space for auto-shooting forward</p>
            <p>Collect glowing spheres to grow and get stronger!</p>
            <p><span style="color: #ff4444;">Red cubes</span> chase you | <span style="color: #ff8800;">Orange cubes</span> shoot back!</p>
            <p><span style="color: #8800aa;">Purple bombers</span> chase you and drop bombs - shoot them down!</p>
            <p style="font-size: 12px; color: #aaaaaa;">🔊 Click anywhere to enable audio</p>
            <p style="font-size: 12px; color: #888888;">Press <strong>Shift+R</strong> to restart</p>
        `;
    }

    updateCamera() {
        // Follow player with smooth camera movement
        const targetPosition = new THREE.Vector3(
            this.player.position.x,
            this.player.position.y + 10,
            this.player.position.z + 10
        );

        this.camera.position.lerp(targetPosition, 0.05);
        this.camera.lookAt(this.player.position);
    }

    updateScore() {
        document.getElementById('score').textContent = `Score: ${this.score}`;
    }

    updateLives() {
        document.getElementById('lives').textContent = `Lives: ${this.lives}`;
    }

    updatePowerDisplay() {
        const bulletCount = Math.min(5, Math.floor(this.playerSize));
        const shootSpeed = Math.max(30, 200 - (this.playerSize * 50));
        document.getElementById('power').textContent = `Power: ${this.powerLevel} | Size: ${this.playerSize.toFixed(1)}x | Bullets: ${bulletCount} | Speed: ${(1000/shootSpeed).toFixed(1)}/s`;
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    gameLoop() {
        requestAnimationFrame(() => this.gameLoop());

        this.updatePlayer();
        this.updateCollectibles();
        this.updateEnemies();
        this.updateShooterEnemies();
        this.updateBomberEnemies();
        this.updateAutoShooting(); // Handle automatic shooting
        this.updateBullets();
        this.updateEnemyBullets();
        this.updateBombs();
        this.updateCamera();

        this.renderer.render(this.scene, this.camera);
    }
}

// Start the game when the page loads
window.addEventListener('load', () => {
    new CubeCollectorGame();
});