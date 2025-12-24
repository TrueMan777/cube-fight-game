# Cube Collector Game

A simple 3D game built with Three.js where you control a green cube to collect glowing cubes scattered around a 3D environment.

## How to Play

1. Open `index.html` in your web browser
2. Use **WASD** or **Arrow Keys** to move your green cube around
3. **Hold Left Mouse Button** for automatic shooting at cursor position
4. **Hold Space bar** for automatic forward shooting
5. **Collect the colorful glowing spheres** to grow bigger and stronger! (+10 points)
   - Your cube **grows in size** with each collection (immediate power boost)
   - **Shooting gets stronger** with every single sphere collected
   - **Multiple bullets** (spread shot), **faster speed**, **higher damage** with each growth
   - **Power level increases** every 3 spheres for bonus features
6. **Destroy red enemy cubes** by shooting them (points = 25 × your power level)
7. **Destroy purple bomber cubes** by shooting them (points = 75 × your power level) - they chase you and drop bombs!
8. **AVOID enemy cubes** - they hunt you down and you lose a life if caught!
9. You have 3 lives - respawn at center with damage flash when caught
10. Enemies respawn after being destroyed (3s for red/orange, 8s for bombers)
11. Press **Shift+R** to restart when game over
12. New collectible spheres spawn automatically when collected
13. **Click anywhere to enable audio** - browsers require user interaction for sound

## Features

- **3D Graphics**: Built with Three.js for smooth 3D rendering
- **Dynamic Lighting**: Ambient, directional, and point lights create atmosphere
- **Smooth Controls**: Responsive WASD/Arrow key movement
- **Automatic Shooting**: Hold mouse/space for continuous auto-fire with smart cooldown
- **Projectile Physics**: Realistic bullet trajectories with collision detection
- **Follow Camera**: Camera smoothly follows the player
- **Floating Animation**: Collectible cubes gently float and rotate
- **Enemy AI**: Red chasers, orange shooters, and aggressive purple bombers with distinct behaviors
- **Growth System**: Player cube grows larger with each sphere eaten
- **Immediate Power Scaling**: Shooting power increases with every single sphere collected
- **Multi-Shot System**: Larger players shoot multiple bullets in spread pattern
- **Power Progression**: Power level increases every 3 spheres for bonus features
- **Combat System**: Destroy enemies with projectiles, area-damage bombs, explosive death effects
- **Lives System**: 3 lives with damage feedback and respawn mechanics
- **Dynamic Scoring**: Points for collecting (+10) and destroying enemies (25-75 × power level)
- **Bomber System**: Aggressive flying enemies that chase and bomb strategically
- **Audio System**: Comprehensive sound effects using Web Audio API
- **Visual Effects**: Muzzle flashes, explosions, eating particles, and power progression
- **Progressive Difficulty**: Larger player = easier target but more powerful weapons
- **Game Over/Restart**: Full restart functionality with Shift+R key combination
- **Infinite Gameplay**: New cubes and enemies spawn continuously

## Game Mechanics

- **Player**: Green cube that grows from 1x to 3x size maximum (3 lives)
  - **Size scaling**: +0.1x per cube collected
  - **Color evolution**: Green → Bright Green → Cyan as power increases
  - **Power levels**: Increase every 3 spheres collected
- **Collectibles**: Colorful floating spheres with random colors and pulsing glow (+10 points each)
  - **Eating effect**: Green particles flow toward player when collected
  - **Growth trigger**: Each sphere makes player bigger and potentially more powerful
  - **Enhanced visibility**: Spherical shape and pulsing emissive effects
- **Enemies**: Red cubes with AI that actively hunt the player (destroyable for 25 × power level points)
- **Projectiles**: Spherical bullets that scale with player size
  - **Size**: 0.08 to 0.3 radius based on player size
  - **Speed**: 0.4 to 1.5 based on player size
  - **Count**: 1 to 5 bullets per shot (spread pattern for larger players)
  - **Damage**: 1 to 6 based on player size
  - **Color**: Green → Yellow-Orange as size increases
- **Combat**: Dynamic shoot cooldown (200ms → 30ms), enhanced multi-flash effects
- **Lives System**: Lose a life when caught, respawn at center with damage flash
- **Collision scaling**: Detection adjusts to player and bullet sizes
- **Respawn System**: Enemies respawn 3 seconds after destruction in safe locations
- **Boundaries**: Playing field is contained within a 75x75 grid with grass texture
- **Audio Feedback**: Shooting, collection, explosion, damage, and power-up sound effects
- **Visual Feedback**: Size changes, color evolution, particle effects, and power indicators

## Technical Details

- Uses Three.js r128 from CDN
- WebGL rendering with shadows enabled
- Web Audio API for real-time sound synthesis
- Responsive design that adapts to window resizing
- Modular class-based architecture for easy extension
- No external audio files - all sounds generated procedurally

## Running the Game

Simply open `index.html` in any modern web browser. No server setup required!

## Future Enhancements

- Add obstacles to avoid
- Implement timer-based challenges
- Add power-ups and special effects
- Include sound effects and background music
- Add different game modes or levels