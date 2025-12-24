# Cube Collector Game

A 3D action game built with Three.js where you control a green cube to collect glowing spheres and fight off enemy cubes in a 3D environment.

## How to Play

1. Open `index.html` in your web browser
2. Use **WASD** or **Arrow Keys** to move your green cube around
3. **Hold Left Mouse Button** for automatic shooting at cursor position
4. **Hold Space bar** for automatic forward shooting
5. **Collect the colorful glowing spheres** to grow bigger and stronger! (+10 points each)
   - Your cube **grows in size** with each collection (0.1x per sphere, max 3x)
   - **Shooting gets stronger** with every single sphere collected
   - **Multiple bullets** (spread shot), **faster firing rate**, **higher damage** with each growth
   - **Power level increases** every 3 spheres for bonus features
6. **Destroy red enemy cubes** by shooting them (points = 25 × bullet damage)
   - Red cubes chase you aggressively - avoid them or destroy them!
7. **Destroy orange shooter cubes** by shooting them (points = 50 × bullet damage)
   - Orange cubes have yellow rotating rings - they shoot back at you when in range!
8. **Destroy purple bomber cubes** by shooting them (points = 75 × bullet damage)
   - Purple bombers fly above you and drop bombs with 2-second fuses
   - Watch for red warning rings on the ground - get away before they explode!
9. **AVOID all enemy cubes** - they hunt you down and you lose a life if caught!
10. **AVOID enemy bullets** - orange shooters fire orange projectiles at you!
11. **AVOID bomb explosions** - purple bombers drop bombs that explode in a 4-unit radius!
12. You have 3 lives - respawn at center with damage flash when caught
13. Enemies respawn after being destroyed:
    - Red chasers: 3 seconds
    - Orange shooters: 5 seconds
    - Purple bombers: 8 seconds
14. Press **Shift+R** to restart when game over
15. New collectible spheres spawn automatically when collected
16. **Click anywhere to enable audio** - browsers require user interaction for sound

## Features

- **3D Graphics**: Built with Three.js r128 for smooth 3D rendering with WebGL
- **Dynamic Lighting**: Ambient, directional, and point lights with shadow mapping
- **Grass Textured Ground**: Procedurally generated grass texture on a 75×75 playing field
- **Smooth Controls**: Responsive WASD/Arrow key movement with boundary constraints
- **Dual Shooting Modes**:
  - Mouse-aimed shooting (hold left mouse button)
  - Forward shooting (hold space bar)
- **Automatic Shooting**: Continuous auto-fire with dynamic cooldown (200ms → 30ms as you grow)
- **Projectile Physics**: Realistic bullet trajectories with collision detection and life timers
- **Follow Camera**: Camera smoothly follows the player with lerp interpolation
- **Floating Animation**: Collectible spheres gently float, rotate, and pulse with emissive glow
- **Three Enemy Types**:
  - **Red Chasers**: Aggressive ground enemies that hunt you down
  - **Orange Shooters**: Ranged enemies with yellow indicator rings that shoot back
  - **Purple Bombers**: Flying enemies with orange/red indicator rings that drop timed bombs
- **Enemy Bullets**: Orange shooters fire projectiles that can damage you
- **Bomb System**: Purple bombers drop bombs with 2-second fuses and 4-unit blast radius
- **Bomb Warnings**: Red warning rings appear on ground before bombs explode
- **Growth System**: Player cube grows larger with each sphere eaten (0.1x per sphere, max 3x)
- **Immediate Power Scaling**: Shooting power increases with every single sphere collected
- **Multi-Shot System**: Larger players shoot 1-5 bullets in spread pattern
- **Power Progression**: Power level increases every 3 spheres for bonus features
- **Color Evolution**: Player and bullets change color as size increases (green → bright green → cyan)
- **Combat System**: Destroy enemies with projectiles, area-damage bombs, explosive death effects
- **Lives System**: 3 lives with damage feedback (red flash) and respawn at center
- **Dynamic Scoring**:
  - Collecting spheres: +10 points each
  - Destroying red enemies: 25 × bullet damage
  - Destroying orange shooters: 50 × bullet damage
  - Destroying purple bombers: 75 × bullet damage
- **Respawn System**: Enemies respawn after delays (3s red, 5s orange, 8s purple)
- **Audio System**: Comprehensive procedural sound effects using Web Audio API
  - Shooting sounds, collection chimes, explosions, damage alerts, power-up sounds
  - Enemy shooting sounds, bomb drop whistles
- **Visual Effects**:
  - Muzzle flashes (scaled with player size)
  - Explosion particles
  - Eating absorption particles
  - Bomb explosion effects with blast waves
  - Power progression indicators
- **Progressive Difficulty**: Larger player = easier target but more powerful weapons
- **Game Over/Restart**: Full restart functionality with Shift+R key combination
- **Infinite Gameplay**: New spheres and enemies spawn continuously

## Game Mechanics

- **Player**: Green cube that grows from 1x to 3x size maximum (3 lives)
  - **Size scaling**: +0.1x per sphere collected (max 3.0x)
  - **Color evolution**: Green → Bright Green → Cyan as size increases
  - **Power levels**: Increase every 3 spheres collected
  - **Position**: Respawns at center (0, 0.5, 0) when caught
- **Collectibles**: Colorful floating spheres with random HSL colors and pulsing emissive glow (+10 points each)
  - **Eating effect**: Green particles flow toward player when collected
  - **Growth trigger**: Each sphere makes player bigger and more powerful immediately
  - **Enhanced visibility**: Spherical shape with pulsing emissive effects and rotation
  - **Auto-spawn**: New sphere spawns when one is collected (away from player)
- **Red Enemy Chasers**: Ground-based red cubes that actively hunt the player
  - **Behavior**: Move toward player with slight randomness to avoid getting stuck
  - **Points**: 25 × bullet damage when destroyed
  - **Respawn**: 3 seconds after destruction
  - **Collision**: Lose a life if touched
- **Orange Shooter Enemies**: Ground-based orange cubes with yellow rotating indicator rings
  - **Behavior**: Move toward player when detected (12-unit range), stop and shoot when in range (10 units)
  - **Shooting**: Fires orange projectiles at player with 2-3 second cooldown
  - **Points**: 50 × bullet damage when destroyed
  - **Respawn**: 5 seconds after destruction
  - **Collision**: Lose a life if touched or hit by their bullets
- **Purple Bomber Enemies**: Flying purple cubes with orange/red rotating indicator rings
  - **Behavior**: Patrols when player far away, aggressively chases when detected (15-unit range)
  - **Bombing**: Drops bombs when close to player (8-unit range) with 3-4.5 second cooldown
  - **Bombs**: Drop from bomber, fall with gravity, explode 2 seconds after hitting ground
  - **Blast Radius**: 4 units - lose a life if caught in explosion
  - **Points**: 75 × bullet damage when destroyed
  - **Respawn**: 8 seconds after destruction
  - **Collision**: Lose a life if touched
- **Player Projectiles**: Spherical bullets that scale with player size
  - **Size**: 0.08 to 0.3 radius based on player size (1.0x to 3.0x)
  - **Speed**: 0.4 to 1.5 based on player size
  - **Count**: 1 to 5 bullets per shot (spread pattern for larger players)
  - **Damage**: 1 to 6 based on player size (floor of size × 2)
  - **Color**: Green → Yellow-Orange as size increases
  - **Life**: 80 to 180 frames based on size
- **Enemy Projectiles**: Orange spheres fired by shooter enemies
  - **Size**: 0.08 radius
  - **Speed**: 0.3 (slower than player bullets)
  - **Life**: 120 frames
  - **Damage**: Instant death if hit
- **Bombs**: Red-orange spheres dropped by bomber enemies
  - **Gravity**: Falls with -0.02 acceleration
  - **Fuse**: 2 seconds after hitting ground
  - **Warning**: Red ring appears on ground during fuse
  - **Blast Radius**: 4 units
  - **Damage**: Instant death if caught in explosion
- **Combat**: Dynamic shoot cooldown (200ms → 30ms as player grows), enhanced multi-flash effects
- **Lives System**: Lose a life when caught by enemy, hit by enemy bullet, or caught in bomb blast
  - Respawn at center with red damage flash (500ms)
  - Game over when all 3 lives lost
- **Collision scaling**: Detection adjusts to player and bullet sizes dynamically
- **Respawn System**: Enemies respawn in safe locations away from player after delays
- **Boundaries**: Playing field is contained within a 75×75 grid with grass texture
- **Audio Feedback**:
  - Shooting sounds (laser-like sweep)
  - Collection chimes (ascending frequency)
  - Explosion sounds (white noise with lowpass filter)
  - Damage alerts (sharp square wave)
  - Power-up sounds (ascending triangle wave)
  - Enemy shooting sounds
  - Bomb drop whistles (falling frequency)
- **Visual Feedback**:
  - Size changes with geometry recreation
  - Color evolution (HSL interpolation)
  - Particle effects (eating, explosions, bomb blasts)
  - Power indicators in UI (power level, size, bullet count, fire rate)
  - Muzzle flashes (scaled with player size, multiple flashes for larger players)
  - Bomb warning rings (red pulsing circles)

## Technical Details

- **Framework**: Three.js r128 loaded from CDN
- **Rendering**: WebGL with PCF soft shadow mapping enabled
- **Audio**: Web Audio API for real-time procedural sound synthesis
  - Master gain node at 30% volume
  - All sounds generated procedurally (no audio files)
  - Audio context resumes on user interaction (browser requirement)
- **Graphics**:
  - Phong and Lambert materials with emissive properties
  - Procedurally generated grass texture (canvas-based)
  - Grid helper overlay for visual reference
- **Physics**:
  - Simple collision detection using distance calculations
  - Gravity simulation for bombs (-0.02 acceleration)
  - Bullet life timers and boundary checks
- **Architecture**: Modular class-based architecture (`CubeCollectorGame` class)
- **Responsive Design**: Adapts to window resizing with camera aspect ratio updates
- **Performance**: RequestAnimationFrame game loop with efficient object pooling concepts

## Running the Game

Simply open `index.html` in any modern web browser. No server setup required!

## Future Enhancements

- Add obstacles/barriers to navigate around
- Implement timer-based challenges or survival mode
- Add special power-up collectibles with unique effects
- Include background music (in addition to existing sound effects)
- Add different game modes (time attack, wave survival, etc.)
- Add boss enemies with unique mechanics
- Implement difficulty scaling based on score/time
- Add particle trail effects for player movement
- Implement save/load high score system
- Add mobile touch controls support