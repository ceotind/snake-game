# 🐍 Snake Game

A modern, feature-rich implementation of the classic Snake game built with HTML5 Canvas and vanilla JavaScript. This game features multiple game modes, particle effects, responsive design, and comprehensive testing.

![Snake Game Screenshot](assets/screenshot-wide.png)

## ✨ Features

### 🎮 Core Gameplay
- **Classic Snake Mechanics**: Traditional snake movement and collision detection
- **Multiple Game Modes**: Classic, Speed, Survival, and Challenge modes
- **Progressive Difficulty**: Game speed increases as score grows
- **High Score System**: Persistent high scores with local storage
- **Snake Skins**: Multiple visual themes for the snake

### 🎨 Visual Effects
- **Particle System**: Dynamic particle effects for food consumption and collisions
- **Smooth Animations**: 60 FPS gameplay with optimized rendering
- **Responsive Design**: Adapts to different screen sizes and devices
- **Modern UI**: Clean, intuitive interface with touch controls

### 🔧 Technical Features
- **Performance Optimized**: Object pooling, efficient rendering, and memory management
- **Cross-Browser Compatible**: Works on all modern browsers
- **Progressive Web App**: Installable with offline support
- **Comprehensive Testing**: Unit tests, integration tests, and automated testing
- **Error Handling**: Robust error handling and user notifications

### 📱 Mobile Support
- **Touch Controls**: Optimized touch controls for mobile devices
- **Responsive Layout**: Adapts to mobile screens and orientations
- **Device Optimization**: Performance optimizations for mobile hardware

## 🚀 Quick Start

### Option 1: Direct Play
1. Clone or download the repository
2. Open `index.html` in your web browser
3. Start playing!

### Option 2: Development Server
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000 in your browser
```

### Option 3: Build for Production
```bash
# Build optimized version
npm run build:production

# Deploy to dist/ folder
```

## 🎯 How to Play

### Controls
- **Arrow Keys** or **WASD**: Control snake direction
- **Space** or **Escape**: Pause/Resume game
- **Touch Controls**: Use on-screen buttons on mobile

### Objective
- Control the snake to eat food and grow longer
- Avoid hitting walls or your own tail
- Achieve the highest score possible

### Scoring
- **Regular Food**: 10 points
- **Special Food**: 25-50 points (with effects)
- **Speed Bonus**: Extra points for fast gameplay

## 📁 Project Structure

```
snake-game/
├── index.html              # Main HTML file
├── manifest.json           # PWA manifest
├── sw.js                   # Service worker
├── package.json            # Node.js dependencies
├── README.md              # This file
├── assets/                # Images and media files
├── css/                   # Stylesheets
│   ├── styles.css         # Main styles
│   ├── game.css           # Game-specific styles
│   ├── responsive.css     # Mobile responsiveness
│   └── enhanced.css       # Advanced features
├── js/                    # JavaScript modules
│   ├── main.js           # Application entry point
│   ├── game.js           # Core game logic
│   ├── snake.js          # Snake implementation
│   ├── food.js           # Food system
│   ├── audio.js          # Audio management
│   ├── storage.js        # Data persistence
│   ├── ui.js             # User interface
│   ├── particles.js      # Particle effects
│   ├── performance.js    # Performance monitoring
│   ├── canvas-renderer.js # Optimized rendering
│   ├── asset-loader.js   # Asset management
│   ├── error-handler.js  # Error handling
│   └── object-pool.js    # Memory management
├── build/                 # Build system
│   ├── build-config.js   # Build configuration
│   └── build.js          # Build script
├── tests/                 # Test suite
│   ├── test-suite.js     # Core test framework
│   ├── browser-compatibility.js # Browser testing
│   ├── automated-tests.js # Automated scenarios
│   └── test-reporter.js  # Test reporting
└── docs/                  # Documentation
    └── api/              # API documentation
```

## 🛠️ Development

### Prerequisites
- Node.js 14.0 or higher
- Modern web browser
- Text editor or IDE

### Setup
```bash
# Clone the repository
git clone https://github.com/username/snake-game.git
cd snake-game

# Install dependencies
npm install

# Start development server
npm run dev
```

### Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for development
- `npm run build:production` - Build optimized for production
- `npm run build:staging` - Build for staging environment
- `npm test` - Run test suite
- `npm run test:automated` - Run automated tests
- `npm run test:compatibility` - Test browser compatibility
- `npm run serve` - Serve built files
- `npm run deploy` - Build and deploy
- `npm run clean` - Clean build directory

### Build Configuration
The build system supports multiple modes:
- **Development**: Unminified, with source maps and debug features
- **Production**: Minified, optimized, and ready for deployment
- **Staging**: Production build with development debugging

## 🧪 Testing

### Test Suite
The project includes comprehensive testing:

```bash
# Run all tests
npm test

# Run automated test scenarios
npm run test:automated

# Test browser compatibility
npm run test:compatibility

# Run tests with coverage
npm run test:coverage
```

### Test Categories
- **Game Mechanics**: Snake movement, collision detection, scoring
- **Performance**: FPS monitoring, memory management, optimization
- **Browser Compatibility**: Cross-browser feature detection
- **Device Testing**: Mobile responsiveness, touch controls
- **Error Handling**: Exception handling, user notifications
- **Integration**: Full game flow testing

### Manual Testing
1. **Gameplay Testing**: Play through all game modes
2. **Browser Testing**: Test in different browsers and devices
3. **Performance Testing**: Monitor FPS and memory usage
4. **Accessibility Testing**: Test with screen readers and keyboard navigation

## 📱 Progressive Web App

### Installation
1. Open the game in a modern browser
2. Look for the "Install" or "Add to Home Screen" prompt
3. Click to install the app
4. The game will be available offline

### PWA Features
- **Offline Support**: Play without internet connection
- **Installable**: Add to home screen like a native app
- **Background Sync**: Sync game data when online
- **Push Notifications**: Receive updates and achievements
- **Responsive Design**: Works on all device sizes

### Service Worker
The service worker provides:
- Static asset caching
- Offline fallback pages
- Background synchronization
- Push notification handling

## 🎨 Customization

### Snake Skins
Add new snake skins by modifying the `snakeSkins` array in `game.js`:

```javascript
this.snakeSkins = [
    { name: 'classic', headColor: '#2E7D32', bodyColor: '#4CAF50' },
    { name: 'blue', headColor: '#1976D2', bodyColor: '#2196F3' },
    // Add your custom skin here
];
```

### Game Modes
Create new game modes by extending the `Game` class and adding mode-specific logic.

### Visual Effects
Customize particle effects in `particles.js` and visual styling in the CSS files.

## 🚀 Deployment

### Static Hosting
Deploy to any static hosting service:
- **GitHub Pages**: Push to GitHub and enable Pages
- **Netlify**: Drag and drop the `dist` folder
- **Vercel**: Connect your repository
- **Firebase Hosting**: Use Firebase CLI

### Build for Deployment
```bash
# Build optimized version
npm run build:production

# Deploy to GitHub Pages
npm run deploy
```

### CDN Deployment
The build system includes CDN optimization:
- Automatic asset versioning
- Cache headers configuration
- Compression and minification
- Service worker integration

## 📊 Performance

### Optimization Features
- **Object Pooling**: Efficient memory management
- **Canvas Optimization**: Hardware-accelerated rendering
- **Lazy Loading**: Assets loaded on demand
- **Code Splitting**: Modular architecture
- **Performance Monitoring**: Real-time FPS and memory tracking

### Performance Metrics
- **Target FPS**: 60 FPS on desktop, 30 FPS on mobile
- **Memory Usage**: Optimized for low-end devices
- **Load Time**: Fast initial load with progressive enhancement
- **Bundle Size**: Minimized JavaScript and CSS

## 🔧 Browser Support

### Supported Browsers
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

### Feature Detection
The game includes comprehensive feature detection:
- Canvas 2D support
- Web Audio API
- Local Storage
- Service Worker support
- Touch events

## 🐛 Troubleshooting

### Common Issues
1. **Game not loading**: Check browser console for errors
2. **Performance issues**: Try lowering quality settings
3. **Audio not working**: Check browser audio permissions
4. **Mobile controls not responding**: Enable touch events in browser settings

### Debug Mode
Enable debug mode by adding `?debug=true` to the URL:
```
http://localhost:3000/?debug=true
```

### Error Reporting
Errors are automatically logged and can be viewed in:
- Browser developer console
- Network tab for failed requests
- Application tab for storage issues

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

### Code Style
- Use ES6+ JavaScript features
- Follow the existing code structure
- Add JSDoc comments for new functions
- Test your changes across different browsers

### Pull Request Process
1. Update documentation for any new features
2. Add tests for new functionality
3. Ensure all tests pass
4. Update the changelog

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Original Snake game concept
- HTML5 Canvas and Web Audio APIs
- Modern JavaScript ES6+ features
- Open source community for tools and inspiration

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/username/snake-game/issues)
- **Discussions**: [GitHub Discussions](https://github.com/username/snake-game/discussions)
- **Email**: support@snakegame.com

## 🔄 Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history and updates.

---

**Built with ❤️ using HTML5 Canvas and JavaScript**

For more information, visit the [project website](https://username.github.io/snake-game) or check out the [API documentation](docs/api/).