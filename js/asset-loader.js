/**
 * Snake Game - Asset Loading System
 * Provides lazy loading and asset management for game resources
 */

export class AssetLoader {
    constructor() {
        this.assets = new Map();
        this.loadingPromises = new Map();
        this.loadedAssets = new Set();
        this.failedAssets = new Set();
        this.assetStats = {
            totalRequested: 0,
            totalLoaded: 0,
            totalFailed: 0,
            totalLoadTime: 0
        };

        // Asset type configurations
        this.assetTypes = {
            image: {
                loader: this.loadImage.bind(this),
                cache: true,
                maxConcurrent: 5
            },
            audio: {
                loader: this.loadAudio.bind(this),
                cache: true,
                maxConcurrent: 3
            },
            json: {
                loader: this.loadJSON.bind(this),
                cache: true,
                maxConcurrent: 10
            },
            text: {
                loader: this.loadText.bind(this),
                cache: false,
                maxConcurrent: 10
            }
        };

        // Loading queues for different asset types
        this.loadingQueues = new Map();
        this.concurrentLoads = new Map();

        // Initialize loading queues
        Object.keys(this.assetTypes).forEach(type => {
            this.loadingQueues.set(type, []);
            this.concurrentLoads.set(type, 0);
        });
    }

    /**
     * Load an asset with lazy loading
     */
    async loadAsset(url, type = 'image', options = {}) {
        try {
            // Check if asset is already loaded
            if (this.loadedAssets.has(url)) {
                return this.assets.get(url);
            }

            // Check if asset is currently loading
            if (this.loadingPromises.has(url)) {
                return await this.loadingPromises.get(url);
            }

            // Check if asset failed to load before
            if (this.failedAssets.has(url)) {
                throw new Error(`Asset failed to load previously: ${url}`);
            }

            this.assetStats.totalRequested++;

            // Create loading promise
            const loadPromise = this.loadAssetInternal(url, type, options);
            this.loadingPromises.set(url, loadPromise);

            const asset = await loadPromise;

            // Clean up loading promise
            this.loadingPromises.delete(url);

            // Cache asset if configured
            if (this.assetTypes[type].cache) {
                this.assets.set(url, asset);
            }

            this.loadedAssets.add(url);
            this.assetStats.totalLoaded++;

            return asset;
        } catch (error) {
            this.loadingPromises.delete(url);
            this.failedAssets.add(url);
            this.assetStats.totalFailed++;

            console.error(`Failed to load asset (${type}): ${url}`, error);
            throw error;
        }
    }

    /**
     * Internal asset loading method
     */
    async loadAssetInternal(url, type, options) {
        const assetType = this.assetTypes[type];
        if (!assetType) {
            throw new Error(`Unsupported asset type: ${type}`);
        }

        // Add to loading queue
        const queue = this.loadingQueues.get(type);
        queue.push({ url, options });

        // Process queue
        return this.processQueue(type);
    }

    /**
     * Process loading queue for specific asset type
     */
    async processQueue(type) {
        const queue = this.loadingQueues.get(type);
        const assetType = this.assetTypes[type];

        if (queue.length === 0) return;

        // Check concurrent load limit
        if (this.concurrentLoads.get(type) >= assetType.maxConcurrent) {
            // Wait for current loads to complete
            await this.waitForSlot(type);
        }

        // Start loading next asset in queue
        const { url, options } = queue.shift();
        this.concurrentLoads.set(type, this.concurrentLoads.get(type) + 1);

        try {
            const startTime = performance.now();
            const asset = await assetType.loader(url, options);
            const loadTime = performance.now() - startTime;

            this.assetStats.totalLoadTime += loadTime;

            return asset;
        } finally {
            this.concurrentLoads.set(type, this.concurrentLoads.get(type) - 1);

            // Process next item in queue if available
            if (queue.length > 0) {
                this.processQueue(type);
            }
        }
    }

    /**
     * Wait for available loading slot
     */
    waitForSlot(type) {
        return new Promise(resolve => {
            const checkSlot = () => {
                if (this.concurrentLoads.get(type) < this.assetTypes[type].maxConcurrent) {
                    resolve();
                } else {
                    setTimeout(checkSlot, 10);
                }
            };
            checkSlot();
        });
    }

    /**
     * Load image asset
     */
    async loadImage(url, options = {}) {
        return new Promise((resolve, reject) => {
            const img = new Image();

            img.onload = () => {
                if (options.crossOrigin) {
                    img.crossOrigin = options.crossOrigin;
                }
                resolve(img);
            };

            img.onerror = () => {
                reject(new Error(`Failed to load image: ${url}`));
            };

            img.src = url;
        });
    }

    /**
     * Load audio asset
     */
    async loadAudio(url, options = {}) {
        return new Promise((resolve, reject) => {
            const audio = new Audio();

            audio.oncanplaythrough = () => resolve(audio);
            audio.onerror = () => reject(new Error(`Failed to load audio: ${url}`));

            audio.preload = options.preload || 'auto';
            audio.src = url;
        });
    }

    /**
     * Load JSON asset
     */
    async loadJSON(url, options = {}) {
        const response = await fetch(url, {
            method: options.method || 'GET',
            headers: options.headers || {},
            ...options.fetchOptions
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    }

    /**
     * Load text asset
     */
    async loadText(url, options = {}) {
        const response = await fetch(url, {
            method: options.method || 'GET',
            headers: options.headers || {},
            ...options.fetchOptions
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.text();
    }

    /**
     * Preload multiple assets
     */
    async preloadAssets(assetList) {
        const preloadPromises = assetList.map(asset =>
            this.loadAsset(asset.url, asset.type, asset.options)
        );

        return Promise.allSettled(preloadPromises);
    }

    /**
     * Get asset loading statistics
     */
    getAssetStats() {
        return {
            ...this.assetStats,
            averageLoadTime: this.assetStats.totalLoadTime / Math.max(this.assetStats.totalLoaded, 1),
            cacheSize: this.assets.size,
            loadingQueueSizes: Object.fromEntries(
                Array.from(this.loadingQueues.entries()).map(([type, queue]) => [type, queue.length])
            ),
            concurrentLoads: Object.fromEntries(this.concurrentLoads.entries())
        };
    }

    /**
     * Clear asset cache
     */
    clearCache() {
        this.assets.clear();
        this.loadedAssets.clear();
        this.failedAssets.clear();

        // Reset statistics
        this.assetStats = {
            totalRequested: 0,
            totalLoaded: 0,
            totalFailed: 0,
            totalLoadTime: 0
        };
    }

    /**
     * Remove specific asset from cache
     */
    removeAsset(url) {
        this.assets.delete(url);
        this.loadedAssets.delete(url);
        this.failedAssets.delete(url);
        this.loadingPromises.delete(url);
    }

    /**
     * Check if asset is loaded
     */
    isAssetLoaded(url) {
        return this.loadedAssets.has(url);
    }

    /**
     * Check if asset failed to load
     */
    isAssetFailed(url) {
        return this.failedAssets.has(url);
    }

    /**
     * Check if asset is currently loading
     */
    isAssetLoading(url) {
        return this.loadingPromises.has(url);
    }

    /**
     * Get asset from cache
     */
    getCachedAsset(url) {
        return this.assets.get(url);
    }

    /**
     * Set asset type configuration
     */
    setAssetTypeConfig(type, config) {
        if (this.assetTypes[type]) {
            this.assetTypes[type] = { ...this.assetTypes[type], ...config };
        }
    }

    /**
     * Create asset manifest for preloading
     */
    createManifest(assets) {
        return assets.map(asset => ({
            url: asset.url,
            type: asset.type || this.inferAssetType(asset.url),
            options: asset.options || {}
        }));
    }

    /**
     * Infer asset type from URL
     */
    inferAssetType(url) {
        const extension = url.split('.').pop().toLowerCase();

        const typeMap = {
            'png': 'image',
            'jpg': 'image',
            'jpeg': 'image',
            'gif': 'image',
            'webp': 'image',
            'svg': 'image',
            'mp3': 'audio',
            'wav': 'audio',
            'ogg': 'audio',
            'json': 'json',
            'txt': 'text',
            'css': 'text',
            'js': 'text'
        };

        return typeMap[extension] || 'text';
    }

    /**
     * Load assets with progress callback
     */
    async loadAssetsWithProgress(assets, onProgress) {
        const totalAssets = assets.length;
        let loadedCount = 0;

        const loadPromises = assets.map(async (asset) => {
            try {
                const result = await this.loadAsset(asset.url, asset.type, asset.options);
                loadedCount++;
                onProgress(loadedCount, totalAssets, asset.url);
                return result;
            } catch (error) {
                loadedCount++;
                onProgress(loadedCount, totalAssets, asset.url, error);
                throw error;
            }
        });

        return Promise.allSettled(loadPromises);
    }
}

/**
 * Asset Manager with lazy loading and dependency management
 */
export class AssetManager {
    constructor() {
        this.assetLoader = new AssetLoader();
        this.assetDependencies = new Map();
        this.assetGroups = new Map();
        this.preloadQueue = [];
    }

    /**
     * Register asset with dependencies
     */
    registerAsset(name, url, type, dependencies = []) {
        this.assetDependencies.set(name, {
            url,
            type,
            dependencies,
            loaded: false,
            asset: null
        });
    }

    /**
     * Create asset group
     */
    createGroup(name, assets) {
        this.assetGroups.set(name, assets);
    }

    /**
     * Load asset with dependency resolution
     */
    async loadAssetWithDependencies(name) {
        const assetInfo = this.assetDependencies.get(name);
        if (!assetInfo) {
            throw new Error(`Asset not registered: ${name}`);
        }

        if (assetInfo.loaded) {
            return assetInfo.asset;
        }

        // Load dependencies first
        for (const dep of assetInfo.dependencies) {
            await this.loadAssetWithDependencies(dep);
        }

        // Load the asset
        assetInfo.asset = await this.assetLoader.loadAsset(assetInfo.url, assetInfo.type);
        assetInfo.loaded = true;

        return assetInfo.asset;
    }

    /**
     * Load asset group
     */
    async loadGroup(name) {
        const assets = this.assetGroups.get(name);
        if (!assets) {
            throw new Error(`Asset group not found: ${name}`);
        }

        const loadPromises = assets.map(asset => this.loadAssetWithDependencies(asset));
        return Promise.allSettled(loadPromises);
    }

    /**
     * Preload assets for better performance
     */
    async preloadAssets() {
        const preloadPromises = this.preloadQueue.map(asset =>
            this.assetLoader.loadAsset(asset.url, asset.type, asset.options)
        );

        return Promise.allSettled(preloadPromises);
    }

    /**
     * Add asset to preload queue
     */
    addToPreloadQueue(url, type, options = {}) {
        this.preloadQueue.push({ url, type, options });
    }

    /**
     * Get asset loading statistics
     */
    getStats() {
        return this.assetLoader.getAssetStats();
    }

    /**
     * Clear all caches
     */
    clearCache() {
        this.assetLoader.clearCache();
        this.assetDependencies.forEach((assetInfo, name) => {
            assetInfo.loaded = false;
            assetInfo.asset = null;
        });
    }
}