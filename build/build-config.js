/**
 * Snake Game - Build Configuration
 * Configuration for building and deploying the game
 */

const buildConfig = {
    // Build metadata
    name: 'Snake Game',
    version: '1.0.0',
    buildNumber: Date.now(),
    timestamp: new Date().toISOString(),

    // Build modes
    modes: {
        development: {
            minify: false,
            sourceMaps: true,
            optimizeAssets: false,
            enableDebug: true,
            bundleAnalyzer: true
        },
        production: {
            minify: true,
            sourceMaps: false,
            optimizeAssets: true,
            enableDebug: false,
            bundleAnalyzer: false
        },
        staging: {
            minify: true,
            sourceMaps: true,
            optimizeAssets: true,
            enableDebug: true,
            bundleAnalyzer: true
        }
    },

    // Entry points
    entry: {
        main: 'js/main.js',
        styles: 'css/styles.css',
        html: 'index.html'
    },

    // Output configuration
    output: {
        dir: 'dist',
        filename: 'snake-game-[version].js',
        cssFilename: 'snake-game-[version].css',
        htmlFilename: 'index.html',
        assetsDir: 'assets',
        staticDir: 'static'
    },

    // Asset optimization
    assets: {
        images: {
            quality: 85,
            maxWidth: 1920,
            maxHeight: 1080,
            formats: ['webp', 'png', 'jpg']
        },
        audio: {
            quality: 0.7,
            formats: ['mp3', 'ogg', 'wav']
        },
        fonts: {
            formats: ['woff2', 'woff', 'ttf']
        }
    },

    // Minification settings
    minification: {
        js: {
            mangle: true,
            compress: {
                drop_console: false, // Keep console logs for debugging
                drop_debugger: true,
                pure_funcs: ['console.debug']
            }
        },
        css: {
            level: 2,
            restructure: true
        },
        html: {
            removeComments: true,
            collapseWhitespace: true,
            minifyJS: true,
            minifyCSS: true
        }
    },

    // CDN configuration
    cdn: {
        enabled: true,
        providers: [
            {
                name: 'jsDelivr',
                baseUrl: 'https://cdn.jsdelivr.net/npm',
                fallback: true
            },
            {
                name: 'UNPKG',
                baseUrl: 'https://unpkg.com',
                fallback: true
            }
        ]
    },

    // Service Worker configuration
    serviceWorker: {
        enabled: true,
        cacheStrategy: 'stale-while-revalidate',
        cacheName: 'snake-game-v1',
        cacheFiles: [
            '/',
            '/index.html',
            '/css/',
            '/js/',
            '/assets/'
        ],
        offlineFallback: '/offline.html'
    },

    // Performance optimization
    performance: {
        lazyLoading: true,
        codeSplitting: true,
        treeShaking: true,
        preloading: {
            critical: ['main.js', 'styles.css'],
            important: ['game.js', 'audio.js'],
            normal: ['particles.js', 'ui.js']
        }
    },

    // Browser support
    browsers: {
        target: [
            'last 2 versions',
            'not dead',
            'not < 2%'
        ],
        polyfills: [
            'Promise',
            'fetch',
            'Object.assign',
            'Array.from'
        ]
    },

    // Deployment targets
    deployment: {
        githubPages: {
            enabled: true,
            branch: 'gh-pages',
            cname: null
        },
        netlify: {
            enabled: true,
            buildCommand: 'npm run build',
            publishDir: 'dist'
        },
        vercel: {
            enabled: true,
            buildCommand: 'npm run build',
            outputDirectory: 'dist'
        },
        firebase: {
            enabled: false,
            hosting: true
        }
    },

    // Testing configuration
    testing: {
        unitTests: true,
        integrationTests: true,
        e2eTests: true,
        performanceTests: true,
        coverageThreshold: 80
    },

    // Analytics and monitoring
    analytics: {
        enabled: true,
        googleAnalytics: null, // Set GA tracking ID
        errorTracking: true,
        performanceMonitoring: true
    },

    // Security
    security: {
        contentSecurityPolicy: true,
        httpsOnly: true,
        noInlineScripts: false, // Allow inline scripts for game
        headers: {
            'X-Frame-Options': 'DENY',
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'strict-origin-when-cross-origin'
        }
    }
};

/**
 * Build utilities
 */
class BuildUtils {
    /**
     * Get current build mode
     */
    static getBuildMode() {
        const args = process.argv.slice(2);
        if (args.includes('--production')) return 'production';
        if (args.includes('--staging')) return 'staging';
        return 'development';
    }

    /**
     * Get build configuration for current mode
     */
    static getCurrentConfig() {
        const mode = this.getBuildMode();
        return {
            ...buildConfig,
            mode,
            settings: buildConfig.modes[mode]
        };
    }

    /**
     * Generate version string
     */
    static generateVersion() {
        const { version, buildNumber } = buildConfig;
        return `${version}-${buildNumber}`;
    }

    /**
     * Get output filename with version
     */
    static getOutputFilename(template) {
        const version = this.generateVersion();
        return template.replace('[version]', version);
    }

    /**
     * Validate build configuration
     */
    static validateConfig() {
        const errors = [];

        if (!buildConfig.name) {
            errors.push('Build name is required');
        }

        if (!buildConfig.version) {
            errors.push('Build version is required');
        }

        if (!buildConfig.entry.main) {
            errors.push('Main entry point is required');
        }

        if (!buildConfig.output.dir) {
            errors.push('Output directory is required');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    /**
     * Get build metadata
     */
    static getBuildMetadata() {
        return {
            name: buildConfig.name,
            version: buildConfig.version,
            buildNumber: buildConfig.buildNumber,
            timestamp: buildConfig.timestamp,
            mode: this.getBuildMode(),
            commitHash: this.getGitCommitHash(),
            branch: this.getGitBranch()
        };
    }

    /**
     * Get Git commit hash
     */
    static getGitCommitHash() {
        try {
            return require('child_process')
                .execSync('git rev-parse HEAD', { encoding: 'utf8' })
                .trim();
        } catch (error) {
            return 'unknown';
        }
    }

    /**
     * Get Git branch
     */
    static getGitBranch() {
        try {
            return require('child_process')
                .execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' })
                .trim();
        } catch (error) {
            return 'unknown';
        }
    }
}

/**
 * Export build configuration and utilities
 */
export { buildConfig, BuildUtils };

// Node.js compatibility
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { buildConfig, BuildUtils };
}