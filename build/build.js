#!/usr/bin/env node

/**
 * Snake Game - Build Script
 * Handles building, minification, and optimization of the game
 */

const fs = require('fs');
const path = require('path');
const { buildConfig, BuildUtils } = require('./build-config');

// Simple minification utilities (in a real project, you'd use tools like Terser, CSSNano, etc.)
class Minifier {
    /**
     * Minify JavaScript
     */
    static minifyJS(code, options = {}) {
        // Basic minification - remove comments and extra whitespace
        let minified = code
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove multi-line comments
            .replace(/\/\/.*$/gm, '') // Remove single-line comments
            .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
            .replace(/\s*([{}();,=+\-*/<>!&|])\s*/g, '$1'); // Remove whitespace around operators

        return minified;
    }

    /**
     * Minify CSS
     */
    static minifyCSS(code, options = {}) {
        let minified = code
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
            .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
            .replace(/\s*([{}:;,>+~])\s*/g, '$1'); // Remove whitespace around selectors/operators

        return minified;
    }

    /**
     * Minify HTML
     */
    static minifyHTML(code, options = {}) {
        let minified = code
            .replace(/<!--[\s\S]*?-->/g, '') // Remove comments
            .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
            .replace(/>\s+</g, '><'); // Remove whitespace between tags

        return minified;
    }
}

/**
 * Asset optimizer
 */
class AssetOptimizer {
    /**
     * Optimize images (placeholder - in real implementation would use sharp or similar)
     */
    static optimizeImage(imagePath, options = {}) {
        console.log(`Optimizing image: ${imagePath}`);
        // Placeholder implementation
        return {
            originalSize: 0,
            optimizedSize: 0,
            compressionRatio: 0
        };
    }

    /**
     * Optimize audio (placeholder)
     */
    static optimizeAudio(audioPath, options = {}) {
        console.log(`Optimizing audio: ${audioPath}`);
        // Placeholder implementation
        return {
            originalSize: 0,
            optimizedSize: 0,
            compressionRatio: 0
        };
    }
}

/**
 * Build system
 */
class BuildSystem {
    constructor() {
        this.config = BuildUtils.getCurrentConfig();
        this.startTime = Date.now();
        this.stats = {
            filesProcessed: 0,
            bytesProcessed: 0,
            optimizations: []
        };
    }

    /**
     * Run the build process
     */
    async build() {
        console.log(`🚀 Starting ${this.config.name} build...`);
        console.log(`Mode: ${this.config.mode}`);
        console.log(`Version: ${BuildUtils.generateVersion()}`);

        try {
            // Validate configuration
            const validation = BuildUtils.validateConfig();
            if (!validation.valid) {
                throw new Error(`Build configuration errors: ${validation.errors.join(', ')}`);
            }

            // Create output directory
            this.createOutputDirectory();

            // Process different asset types
            await this.processJavaScript();
            await this.processCSS();
            await this.processHTML();
            await this.processAssets();

            // Generate service worker
            if (this.config.serviceWorker.enabled) {
                await this.generateServiceWorker();
            }

            // Generate build manifest
            this.generateBuildManifest();

            // Print build statistics
            this.printBuildStats();

            console.log('✅ Build completed successfully!');
            return true;

        } catch (error) {
            console.error('❌ Build failed:', error.message);
            process.exit(1);
        }
    }

    /**
     * Create output directory
     */
    createOutputDirectory() {
        const outputDir = this.config.output.dir;
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Create subdirectories
        const subdirs = [this.config.output.assetsDir, this.config.output.staticDir];
        subdirs.forEach(dir => {
            const fullPath = path.join(outputDir, dir);
            if (!fs.existsSync(fullPath)) {
                fs.mkdirSync(fullPath, { recursive: true });
            }
        });
    }

    /**
     * Process JavaScript files
     */
    async processJavaScript() {
        console.log('📄 Processing JavaScript files...');

        const entryFile = this.config.entry.main;
        if (!fs.existsSync(entryFile)) {
            throw new Error(`Entry file not found: ${entryFile}`);
        }

        let jsCode = fs.readFileSync(entryFile, 'utf8');

        // Bundle dependencies (simplified - in real project use webpack/rollup)
        jsCode = await this.bundleDependencies(jsCode);

        // Minify if enabled
        if (this.config.settings.minify) {
            jsCode = Minifier.minifyJS(jsCode, this.config.minification.js);
        }

        // Generate output filename
        const outputFilename = BuildUtils.getOutputFilename(this.config.output.filename);
        const outputPath = path.join(this.config.output.dir, outputFilename);

        fs.writeFileSync(outputPath, jsCode, 'utf8');

        this.stats.filesProcessed++;
        this.stats.bytesProcessed += jsCode.length;

        console.log(`✅ JavaScript processed: ${outputFilename}`);
    }

    /**
     * Bundle JavaScript dependencies (simplified implementation)
     */
    async bundleDependencies(mainCode) {
        // This is a simplified bundler - in production, use proper bundlers
        const importRegex = /import\s+.*?\s+from\s+['"](.+?)['"]/g;
        let bundledCode = mainCode;
        let match;

        while ((match = importRegex.exec(mainCode)) !== null) {
            const importPath = match[1];
            if (importPath.startsWith('./') || importPath.startsWith('../')) {
                const fullPath = path.resolve(path.dirname(this.config.entry.main), importPath);
                if (fs.existsSync(fullPath + '.js')) {
                    const importedCode = fs.readFileSync(fullPath + '.js', 'utf8');
                    bundledCode = importedCode + '\n' + bundledCode;
                }
            }
        }

        return bundledCode;
    }

    /**
     * Process CSS files
     */
    async processCSS() {
        console.log('🎨 Processing CSS files...');

        const cssFiles = [
            this.config.entry.styles,
            'css/game.css',
            'css/responsive.css',
            'css/enhanced.css'
        ];

        let combinedCSS = '';

        for (const cssFile of cssFiles) {
            if (fs.existsSync(cssFile)) {
                const cssCode = fs.readFileSync(cssFile, 'utf8');
                combinedCSS += cssCode + '\n';
            }
        }

        // Minify if enabled
        if (this.config.settings.minify) {
            combinedCSS = Minifier.minifyCSS(combinedCSS, this.config.minification.css);
        }

        const outputFilename = BuildUtils.getOutputFilename(this.config.output.cssFilename);
        const outputPath = path.join(this.config.output.dir, outputFilename);

        fs.writeFileSync(outputPath, combinedCSS, 'utf8');

        this.stats.filesProcessed++;
        this.stats.bytesProcessed += combinedCSS.length;

        console.log(`✅ CSS processed: ${outputFilename}`);
    }

    /**
     * Process HTML file
     */
    async processHTML() {
        console.log('📄 Processing HTML file...');

        const htmlFile = this.config.entry.html;
        if (!fs.existsSync(htmlFile)) {
            throw new Error(`HTML file not found: ${htmlFile}`);
        }

        let htmlCode = fs.readFileSync(htmlFile, 'utf8');

        // Update asset references with versioned filenames
        const version = BuildUtils.generateVersion();
        htmlCode = htmlCode
            .replace(/snake-game\.js/g, `snake-game-${version}.js`)
            .replace(/snake-game\.css/g, `snake-game-${version}.css`);

        // Add build metadata
        const buildMeta = BuildUtils.getBuildMetadata();
        htmlCode = htmlCode.replace(
            '<meta name="generator" content="Snake Game">',
            `<meta name="generator" content="Snake Game ${buildMeta.version}">`
        );

        // Minify if enabled
        if (this.config.settings.minify) {
            htmlCode = Minifier.minifyHTML(htmlCode, this.config.minification.html);
        }

        const outputPath = path.join(this.config.output.dir, this.config.output.htmlFilename);
        fs.writeFileSync(outputPath, htmlCode, 'utf8');

        this.stats.filesProcessed++;
        this.stats.bytesProcessed += htmlCode.length;

        console.log(`✅ HTML processed: ${this.config.output.htmlFilename}`);
    }

    /**
     * Process assets
     */
    async processAssets() {
        console.log('📦 Processing assets...');

        const assetsDir = 'assets';
        const outputAssetsDir = path.join(this.config.output.dir, this.config.output.assetsDir);

        if (fs.existsSync(assetsDir)) {
            this.copyDirectory(assetsDir, outputAssetsDir);
            console.log('✅ Assets copied');
        }
    }

    /**
     * Copy directory recursively
     */
    copyDirectory(source, destination) {
        if (!fs.existsSync(destination)) {
            fs.mkdirSync(destination, { recursive: true });
        }

        const files = fs.readdirSync(source);

        for (const file of files) {
            const sourcePath = path.join(source, file);
            const destPath = path.join(destination, file);

            if (fs.statSync(sourcePath).isDirectory()) {
                this.copyDirectory(sourcePath, destPath);
            } else {
                fs.copyFileSync(sourcePath, destPath);
                this.stats.filesProcessed++;
            }
        }
    }

    /**
     * Generate service worker
     */
    async generateServiceWorker() {
        console.log('🔧 Generating service worker...');

        const swTemplate = `
self.addEventListener('install', (event) => {
    console.log('Service Worker installing...');
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    console.log('Service Worker activating...');
    event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                if (response) {
                    return response;
                }
                return fetch(event.request);
            })
    );
});
        `;

        const swPath = path.join(this.config.output.dir, 'sw.js');
        fs.writeFileSync(swPath, swTemplate, 'utf8');

        console.log('✅ Service worker generated');
    }

    /**
     * Generate build manifest
     */
    generateBuildManifest() {
        const manifest = {
            ...BuildUtils.getBuildMetadata(),
            build: {
                duration: Date.now() - this.startTime,
                stats: this.stats,
                config: this.config
            },
            files: this.getBuiltFiles()
        };

        const manifestPath = path.join(this.config.output.dir, 'build-manifest.json');
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

        console.log('✅ Build manifest generated');
    }

    /**
     * Get list of built files
     */
    getBuiltFiles() {
        const outputDir = this.config.output.dir;
        const files = [];

        if (fs.existsSync(outputDir)) {
            const items = fs.readdirSync(outputDir, { withFileTypes: true });

            for (const item of items) {
                if (item.isFile()) {
                    const filePath = path.join(outputDir, item.name);
                    const stats = fs.statSync(filePath);
                    files.push({
                        name: item.name,
                        path: filePath,
                        size: stats.size,
                        modified: stats.mtime.toISOString()
                    });
                }
            }
        }

        return files;
    }

    /**
     * Print build statistics
     */
    printBuildStats() {
        const duration = Date.now() - this.startTime;
        const version = BuildUtils.generateVersion();

        console.log('\n' + '='.repeat(50));
        console.log('📊 BUILD STATISTICS');
        console.log('='.repeat(50));
        console.log(`Build Version: ${version}`);
        console.log(`Build Mode: ${this.config.mode}`);
        console.log(`Duration: ${duration}ms`);
        console.log(`Files Processed: ${this.stats.filesProcessed}`);
        console.log(`Bytes Processed: ${this.stats.bytesProcessed.toLocaleString()}`);
        console.log(`Output Directory: ${this.config.output.dir}`);
        console.log('='.repeat(50));
    }
}

/**
 * Command line interface
 */
class CLI {
    constructor() {
        this.buildSystem = new BuildSystem();
    }

    /**
     * Parse command line arguments
     */
    parseArgs() {
        const args = process.argv.slice(2);
        const options = {};

        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            switch (arg) {
                case '--production':
                case '--staging':
                case '--development':
                    options.mode = arg.substring(2);
                    break;
                case '--output':
                    options.outputDir = args[++i];
                    break;
                case '--version':
                    options.showVersion = true;
                    break;
                case '--help':
                    options.showHelp = true;
                    break;
                default:
                    if (arg.startsWith('--')) {
                        console.warn(`Unknown option: ${arg}`);
                    }
            }
        }

        return options;
    }

    /**
     * Show help information
     */
    showHelp() {
        console.log(`
Snake Game Build Script

Usage: node build.js [options]

Options:
  --production    Build for production
  --staging       Build for staging
  --development   Build for development (default)
  --output <dir>  Specify output directory
  --version       Show version information
  --help          Show this help message

Examples:
  node build.js
  node build.js --production
  node build.js --output ./custom-dist
        `);
    }

    /**
     * Show version information
     */
    showVersion() {
        const metadata = BuildUtils.getBuildMetadata();
        console.log(`
${buildConfig.name} Build Script
Version: ${metadata.version}
Build: ${metadata.buildNumber}
Mode: ${metadata.mode}
        `);
    }

    /**
     * Run the CLI
     */
    async run() {
        const options = this.parseArgs();

        if (options.showHelp) {
            this.showHelp();
            return;
        }

        if (options.showVersion) {
            this.showVersion();
            return;
        }

        // Apply options to config
        if (options.outputDir) {
            this.buildSystem.config.output.dir = options.outputDir;
        }

        // Run build
        await this.buildSystem.build();
    }
}

// Run CLI if this script is executed directly
if (require.main === module) {
    const cli = new CLI();
    cli.run().catch(error => {
        console.error('Build failed:', error.message);
        process.exit(1);
    });
}

module.exports = { BuildSystem, CLI, Minifier, AssetOptimizer };