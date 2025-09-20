/**
 * Snake Game - Browser Compatibility Tests
 * Tests for cross-browser compatibility and feature detection
 */

class BrowserCompatibilityTester {
    constructor() {
        this.results = {
            browser: this.detectBrowser(),
            features: {},
            score: 0,
            maxScore: 0
        };
    }

    /**
     * Detect current browser
     */
    detectBrowser() {
        const userAgent = navigator.userAgent;
        const vendor = navigator.vendor;

        if (userAgent.includes('Chrome')) return 'Chrome';
        if (userAgent.includes('Firefox')) return 'Firefox';
        if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
        if (userAgent.includes('Edge')) return 'Edge';
        if (userAgent.includes('Opera') || userAgent.includes('OPR')) return 'Opera';
        if (userAgent.includes('Trident')) return 'Internet Explorer';

        return 'Unknown';
    }

    /**
     * Test all browser features
     */
    async testAllFeatures() {
        console.log('🌐 Testing Browser Compatibility...');

        const features = [
            { name: 'Canvas 2D', test: this.testCanvas2D.bind(this), weight: 10 },
            { name: 'Web Audio API', test: this.testWebAudio.bind(this), weight: 8 },
            { name: 'Local Storage', test: this.testLocalStorage.bind(this), weight: 6 },
            { name: 'ES6 Modules', test: this.testES6Modules.bind(this), weight: 7 },
            { name: 'WebGL', test: this.testWebGL.bind(this), weight: 5 },
            { name: 'Service Worker', test: this.testServiceWorker.bind(this), weight: 6 },
            { name: 'Touch Events', test: this.testTouchEvents.bind(this), weight: 4 },
            { name: 'Device Orientation', test: this.testDeviceOrientation.bind(this), weight: 3 },
            { name: 'High DPI Support', test: this.testHighDPISupport.bind(this), weight: 4 },
            { name: 'Pointer Events', test: this.testPointerEvents.bind(this), weight: 3 },
            { name: 'Intersection Observer', test: this.testIntersectionObserver.bind(this), weight: 4 },
            { name: 'Web Workers', test: this.testWebWorkers.bind(this), weight: 5 },
            { name: 'Performance API', test: this.testPerformanceAPI.bind(this), weight: 4 },
            { name: 'Custom Elements', test: this.testCustomElements.bind(this), weight: 3 },
            { name: 'Shadow DOM', test: this.testShadowDOM.bind(this), weight: 3 }
        ];

        for (const feature of features) {
            this.results.maxScore += feature.weight;
            try {
                const supported = await feature.test();
                this.results.features[feature.name] = {
                    supported,
                    score: supported ? feature.weight : 0
                };
                if (supported) {
                    this.results.score += feature.weight;
                }
                console.log(`${supported ? '✅' : '❌'} ${feature.name}: ${supported ? 'Supported' : 'Not Supported'}`);
            } catch (error) {
                this.results.features[feature.name] = {
                    supported: false,
                    score: 0,
                    error: error.message
                };
                console.error(`❌ ${feature.name}: Error - ${error.message}`);
            }
        }

        this.printResults();
        return this.results;
    }

    /**
     * Test Canvas 2D support
     */
    testCanvas2D() {
        const canvas = document.createElement('canvas');
        return !!(canvas.getContext && canvas.getContext('2d'));
    }

    /**
     * Test Web Audio API support
     */
    testWebAudio() {
        return !!(window.AudioContext || window.webkitAudioContext);
    }

    /**
     * Test Local Storage support
     */
    testLocalStorage() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, 'test');
            localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Test ES6 Modules support
     */
    testES6Modules() {
        return 'noModule' in HTMLScriptElement.prototype;
    }

    /**
     * Test WebGL support
     */
    testWebGL() {
        try {
            const canvas = document.createElement('canvas');
            return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
        } catch (e) {
            return false;
        }
    }

    /**
     * Test Service Worker support
     */
    testServiceWorker() {
        return 'serviceWorker' in navigator;
    }

    /**
     * Test Touch Events support
     */
    testTouchEvents() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    /**
     * Test Device Orientation support
     */
    testDeviceOrientation() {
        return 'orientation' in window || 'onorientationchange' in window;
    }

    /**
     * Test High DPI support
     */
    testHighDPISupport() {
        return window.devicePixelRatio > 1;
    }

    /**
     * Test Pointer Events support
     */
    testPointerEvents() {
        return window.PointerEvent !== undefined;
    }

    /**
     * Test Intersection Observer support
     */
    testIntersectionObserver() {
        return 'IntersectionObserver' in window;
    }

    /**
     * Test Web Workers support
     */
    testWebWorkers() {
        return 'Worker' in window;
    }

    /**
     * Test Performance API support
     */
    testPerformanceAPI() {
        return 'performance' in window && 'getEntriesByType' in performance;
    }

    /**
     * Test Custom Elements support
     */
    testCustomElements() {
        return 'customElements' in window;
    }

    /**
     * Test Shadow DOM support
     */
    testShadowDOM() {
        return 'attachShadow' in Element.prototype;
    }

    /**
     * Print compatibility results
     */
    printResults() {
        const percentage = ((this.results.score / this.results.maxScore) * 100).toFixed(1);

        console.log('\n' + '='.repeat(60));
        console.log('🌐 BROWSER COMPATIBILITY RESULTS');
        console.log('='.repeat(60));
        console.log(`Browser: ${this.results.browser}`);
        console.log(`Compatibility Score: ${this.results.score}/${this.results.maxScore} (${percentage}%)`);
        console.log('\nFeature Support:');

        Object.entries(this.results.features).forEach(([name, result]) => {
            const status = result.supported ? '✅' : '❌';
            console.log(`  ${status} ${name}`);
        });

        console.log('\nRecommendations:');
        this.printRecommendations();
        console.log('='.repeat(60));
    }

    /**
     * Print recommendations based on test results
     */
    printRecommendations() {
        const unsupported = Object.entries(this.results.features)
            .filter(([_, result]) => !result.supported)
            .map(([name, _]) => name);

        if (unsupported.length === 0) {
            console.log('✅ All features supported! Your browser is fully compatible.');
            return;
        }

        if (unsupported.includes('Canvas 2D')) {
            console.log('❌ Canvas 2D not supported - Game cannot run');
        }

        if (unsupported.includes('Local Storage')) {
            console.log('⚠️  Local Storage not supported - Game progress will not be saved');
        }

        if (unsupported.includes('Web Audio API')) {
            console.log('⚠️  Web Audio API not supported - Audio features will be disabled');
        }

        if (unsupported.includes('Touch Events')) {
            console.log('⚠️  Touch Events not supported - Mobile controls may not work');
        }

        if (unsupported.includes('Service Worker')) {
            console.log('⚠️  Service Worker not supported - Offline functionality will be limited');
        }

        const percentage = ((this.results.score / this.results.maxScore) * 100).toFixed(1);
        if (percentage < 50) {
            console.log('❌ Poor compatibility - Consider updating your browser');
        } else if (percentage < 80) {
            console.log('⚠️  Moderate compatibility - Some features may not work as expected');
        } else {
            console.log('✅ Good compatibility - Game should work well');
        }
    }

    /**
     * Get compatibility score
     */
    getCompatibilityScore() {
        return {
            score: this.results.score,
            maxScore: this.results.maxScore,
            percentage: ((this.results.score / this.results.maxScore) * 100).toFixed(1),
            browser: this.results.browser,
            features: this.results.features
        };
    }
}

/**
 * Device-specific optimizations
 */
class DeviceOptimizer {
    constructor() {
        this.deviceInfo = this.detectDevice();
        this.optimizations = {};
    }

    /**
     * Detect device type and capabilities
     */
    detectDevice() {
        const userAgent = navigator.userAgent;
        const deviceInfo = {
            type: 'desktop',
            os: 'unknown',
            browser: 'unknown',
            touchSupport: 'ontouchstart' in window,
            screenSize: {
                width: window.screen.width,
                height: window.screen.height
            },
            viewportSize: {
                width: window.innerWidth,
                height: window.innerHeight
            },
            devicePixelRatio: window.devicePixelRatio || 1,
            hardwareConcurrency: navigator.hardwareConcurrency || 1,
            memory: this.getMemoryInfo()
        };

        // Detect mobile devices
        if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
            deviceInfo.type = 'mobile';
        } else if (/iPad|Android|Tablet/i.test(userAgent)) {
            deviceInfo.type = 'tablet';
        }

        // Detect OS
        if (userAgent.includes('Windows')) deviceInfo.os = 'windows';
        else if (userAgent.includes('Mac')) deviceInfo.os = 'macos';
        else if (userAgent.includes('Linux')) deviceInfo.os = 'linux';
        else if (userAgent.includes('Android')) deviceInfo.os = 'android';
        else if (userAgent.includes('iOS')) deviceInfo.os = 'ios';

        return deviceInfo;
    }

    /**
     * Get memory information
     */
    getMemoryInfo() {
        if ('memory' in performance) {
            return {
                used: Math.round(performance.memory.usedJSHeapSize / 1048576), // MB
                total: Math.round(performance.memory.totalJSHeapSize / 1048576), // MB
                limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576) // MB
            };
        }
        return null;
    }

    /**
     * Apply device-specific optimizations
     */
    applyOptimizations(gameInstance) {
        console.log('🔧 Applying device-specific optimizations...');

        const optimizations = {
            performance: this.optimizePerformance(gameInstance),
            rendering: this.optimizeRendering(gameInstance),
            controls: this.optimizeControls(gameInstance),
            audio: this.optimizeAudio(gameInstance),
            storage: this.optimizeStorage(gameInstance)
        };

        this.optimizations = optimizations;
        console.log('✅ Device optimizations applied');
        return optimizations;
    }

    /**
     * Optimize performance based on device
     */
    optimizePerformance(gameInstance) {
        const { type, hardwareConcurrency, memory } = this.deviceInfo;

        let settings = {
            targetFPS: 60,
            particleCount: 50,
            qualityLevel: 1.0,
            enableShadows: true,
            enableParticles: true
        };

        // Mobile optimizations
        if (type === 'mobile') {
            settings.targetFPS = 30;
            settings.particleCount = 20;
            settings.qualityLevel = 0.7;
            settings.enableShadows = false;
            settings.enableParticles = hardwareConcurrency < 4;
        }

        // Low-end device optimizations
        if (hardwareConcurrency < 2 || (memory && memory.total < 100)) {
            settings.targetFPS = 24;
            settings.particleCount = 10;
            settings.qualityLevel = 0.5;
            settings.enableShadows = false;
            settings.enableParticles = false;
        }

        // Apply settings to game
        if (gameInstance.performanceManager) {
            gameInstance.performanceManager.setTargetFPS(settings.targetFPS);
            gameInstance.performanceManager.setQualityLevel(settings.qualityLevel);
        }

        return settings;
    }

    /**
     * Optimize rendering based on device
     */
    optimizeRendering(gameInstance) {
        const { devicePixelRatio, type } = this.deviceInfo;

        let settings = {
            pixelRatio: Math.min(devicePixelRatio, 2), // Cap at 2x
            useOffscreenBuffer: true,
            enableDirtyRectangles: true,
            canvasSize: 400
        };

        // Mobile rendering optimizations
        if (type === 'mobile') {
            settings.pixelRatio = 1; // Use 1x on mobile for better performance
            settings.canvasSize = Math.min(350, window.innerWidth - 40);
        }

        // Apply canvas renderer settings
        if (gameInstance.canvasRenderer) {
            gameInstance.canvasRenderer.setPixelRatio(settings.pixelRatio);
        }

        return settings;
    }

    /**
     * Optimize controls based on device
     */
    optimizeControls(gameInstance) {
        const { type, touchSupport } = this.deviceInfo;

        let settings = {
            enableTouchControls: touchSupport && (type === 'mobile' || type === 'tablet'),
            enableKeyboardControls: type === 'desktop',
            controlSensitivity: 1.0,
            swipeThreshold: 30
        };

        // Mobile control optimizations
        if (type === 'mobile') {
            settings.controlSensitivity = 1.2;
            settings.swipeThreshold = 20;
        }

        return settings;
    }

    /**
     * Optimize audio based on device
     */
    optimizeAudio(gameInstance) {
        const { type } = this.deviceInfo;

        let settings = {
            masterVolume: 0.7,
            sfxVolume: 0.8,
            musicVolume: 0.5,
            enableAudio: true
        };

        // Mobile audio optimizations
        if (type === 'mobile') {
            settings.masterVolume = 0.5; // Lower volume on mobile
            settings.musicVolume = 0.3; // Reduce music volume
        }

        // Apply audio settings
        if (gameInstance.audioManager) {
            gameInstance.audioManager.setMasterVolume(settings.masterVolume);
            gameInstance.audioManager.setSFXVolume(settings.sfxVolume);
            gameInstance.audioManager.setMusicVolume(settings.musicVolume);
        }

        return settings;
    }

    /**
     * Optimize storage based on device
     */
    optimizeStorage(gameInstance) {
        const { type } = this.deviceInfo;

        let settings = {
            enableLocalStorage: true,
            enableIndexedDB: true,
            maxStorageSize: 5 * 1024 * 1024 // 5MB
        };

        // Mobile storage limitations
        if (type === 'mobile') {
            settings.maxStorageSize = 2 * 1024 * 1024; // 2MB on mobile
        }

        return settings;
    }

    /**
     * Get device information
     */
    getDeviceInfo() {
        return this.deviceInfo;
    }

    /**
     * Get applied optimizations
     */
    getOptimizations() {
        return this.optimizations;
    }
}

// Export for use in other modules
export { BrowserCompatibilityTester, DeviceOptimizer };

// Auto-test browser compatibility if this script is loaded directly
if (typeof window !== 'undefined' && window.location) {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('testCompatibility') === 'true') {
        document.addEventListener('DOMContentLoaded', async () => {
            const tester = new BrowserCompatibilityTester();
            await tester.testAllFeatures();

            // Apply device optimizations
            const optimizer = new DeviceOptimizer();
            console.log('Device Info:', optimizer.getDeviceInfo());
        });
    }
}