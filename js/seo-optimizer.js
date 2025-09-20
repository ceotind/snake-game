/**
 * Snake Game - SEO Optimizer
 * Optimizes the game for search engines and social media sharing
 */

class SEOOptimizer {
    constructor() {
        this.metaTags = new Map();
        this.structuredData = {};
        this.socialMediaCards = {};
        this.performanceMetrics = {};

        this.init();
    }

    /**
     * Initialize SEO optimization
     */
    init() {
        this.setupMetaTags();
        this.setupStructuredData();
        this.setupSocialMediaCards();
        this.setupCanonicalURLs();
        this.setupRobotsDirectives();
        this.setupPerformanceHints();
        this.setupAnalytics();
        this.startMonitoring();
    }

    /**
     * Setup meta tags for SEO
     */
    setupMetaTags() {
        const gameInfo = this.getGameInfo();

        // Basic meta tags
        this.setMetaTag('description', gameInfo.description);
        this.setMetaTag('keywords', gameInfo.keywords);
        this.setMetaTag('author', gameInfo.author);
        this.setMetaTag('robots', 'index, follow');
        this.setMetaTag('googlebot', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
        this.setMetaTag('bingbot', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');

        // Open Graph tags
        this.setMetaTag('og:title', gameInfo.title, 'property');
        this.setMetaTag('og:description', gameInfo.description, 'property');
        this.setMetaTag('og:image', gameInfo.image, 'property');
        this.setMetaTag('og:url', gameInfo.url, 'property');
        this.setMetaTag('og:type', 'website', 'property');
        this.setMetaTag('og:site_name', gameInfo.siteName, 'property');
        this.setMetaTag('og:locale', 'en_US', 'property');

        // Twitter Card tags
        this.setMetaTag('twitter:card', 'summary_large_image');
        this.setMetaTag('twitter:title', gameInfo.title);
        this.setMetaTag('twitter:description', gameInfo.description);
        this.setMetaTag('twitter:image', gameInfo.image);
        this.setMetaTag('twitter:site', gameInfo.twitterHandle);
        this.setMetaTag('twitter:creator', gameInfo.twitterHandle);

        // Additional SEO tags
        this.setMetaTag('theme-color', '#2E7D32');
        this.setMetaTag('msapplication-TileColor', '#2E7D32');
        this.setMetaTag('msapplication-config', '/browserconfig.xml');

        // Mobile optimization
        this.setMetaTag('viewport', 'width=device-width, initial-scale=1.0, shrink-to-fit=no');
        this.setMetaTag('mobile-web-app-capable', 'yes');
        this.setMetaTag('apple-mobile-web-app-capable', 'yes');
        this.setMetaTag('apple-mobile-web-app-status-bar-style', 'black-translucent');
        this.setMetaTag('apple-mobile-web-app-title', gameInfo.title);

        // Performance hints
        this.setMetaTag('format-detection', 'telephone=no');
        this.setMetaTag('msapplication-tap-highlight', 'no');

        // Security
        this.setMetaTag('referrer', 'strict-origin-when-cross-origin');
    }

    /**
     * Set meta tag
     */
    setMetaTag(name, content, attribute = 'name') {
        if (!content) return;

        let element = document.querySelector(`meta[${attribute}="${name}"]`);

        if (!element) {
            element = document.createElement('meta');
            element.setAttribute(attribute, name);
            document.head.appendChild(element);
        }

        element.setAttribute('content', content);
        this.metaTags.set(name, content);
    }

    /**
     * Get game information
     */
    getGameInfo() {
        return {
            title: 'Snake Game - Classic HTML5 Game',
            description: 'Play the classic Snake game built with HTML5 Canvas and JavaScript. Features multiple game modes, particle effects, responsive design, and offline support. Free to play in your browser!',
            keywords: 'snake game, html5 game, canvas game, javascript game, browser game, classic game, arcade game, free game, online game, mobile game',
            author: 'Snake Game Developer',
            siteName: 'Snake Game',
            image: '/assets/og-image.png',
            url: window.location.origin,
            twitterHandle: '@snakegame'
        };
    }

    /**
     * Setup structured data (JSON-LD)
     */
    setupStructuredData() {
        this.structuredData = {
            '@context': 'https://schema.org',
            '@type': 'VideoGame',
            'name': 'Snake Game',
            'description': 'Classic Snake game built with HTML5 Canvas and JavaScript',
            'genre': ['Arcade', 'Action', 'Casual'],
            'gamePlatform': ['Web Browser', 'Mobile Browser'],
            'operatingSystem': ['Any'],
            'applicationCategory': 'GameApplication',
            'offers': {
                '@type': 'Offer',
                'price': '0',
                'priceCurrency': 'USD'
            },
            'author': {
                '@type': 'Organization',
                'name': 'Snake Game Developer'
            },
            'aggregateRating': {
                '@type': 'AggregateRating',
                'ratingValue': '4.5',
                'ratingCount': '1000'
            },
            'screenshot': '/assets/screenshot-wide.png',
            'playMode': 'SinglePlayer',
            'url': window.location.origin,
            'datePublished': '2024-01-01',
            'dateModified': new Date().toISOString().split('T')[0]
        };

        this.injectStructuredData();
    }

    /**
     * Inject structured data into page
     */
    injectStructuredData() {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(this.structuredData);
        document.head.appendChild(script);
    }

    /**
     * Setup social media cards
     */
    setupSocialMediaCards() {
        this.socialMediaCards = {
            facebook: {
                'og:image': '/assets/facebook-card.png',
                'og:image:width': '1200',
                'og:image:height': '630'
            },
            twitter: {
                'twitter:image': '/assets/twitter-card.png',
                'twitter:card': 'summary_large_image'
            },
            linkedin: {
                'og:image': '/assets/linkedin-card.png',
                'og:image:width': '1200',
                'og:image:height': '627'
            }
        };

        this.updateSocialMetaTags();
    }

    /**
     * Update social media meta tags
     */
    updateSocialMetaTags() {
        const urlParams = new URLSearchParams(window.location.search);
        const shareMode = urlParams.get('share');

        if (shareMode && this.socialMediaCards[shareMode]) {
            Object.entries(this.socialMediaCards[shareMode]).forEach(([key, value]) => {
                this.setMetaTag(key, value, 'property');
            });
        }
    }

    /**
     * Setup canonical URLs
     */
    setupCanonicalURLs() {
        const canonicalURL = window.location.origin + window.location.pathname;

        // Remove canonical link if it exists
        const existingCanonical = document.querySelector('link[rel="canonical"]');
        if (existingCanonical) {
            existingCanonical.remove();
        }

        // Add canonical link
        const link = document.createElement('link');
        link.rel = 'canonical';
        link.href = canonicalURL;
        document.head.appendChild(link);
    }

    /**
     * Setup robots directives
     */
    setupRobotsDirectives() {
        // Remove existing robots meta tags
        const existingRobots = document.querySelectorAll('meta[name="robots"]');
        existingRobots.forEach(tag => tag.remove());

        // Add comprehensive robots meta tag
        const robotsMeta = document.createElement('meta');
        robotsMeta.name = 'robots';
        robotsMeta.content = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
        document.head.appendChild(robotsMeta);
    }

    /**
     * Setup performance hints
     */
    setupPerformanceHints() {
        // DNS prefetch
        const dnsPrefetchDomains = [
            'fonts.googleapis.com',
            'fonts.gstatic.com',
            'cdn.jsdelivr.net',
            'unpkg.com'
        ];

        dnsPrefetchDomains.forEach(domain => {
            const link = document.createElement('link');
            link.rel = 'dns-prefetch';
            link.href = `//${domain}`;
            document.head.appendChild(link);
        });

        // Preconnect to critical resources
        const preconnectDomains = [
            'https://cdn.jsdelivr.net',
            'https://unpkg.com'
        ];

        preconnectDomains.forEach(url => {
            const link = document.createElement('link');
            link.rel = 'preconnect';
            link.href = url;
            link.crossOrigin = 'anonymous';
            document.head.appendChild(link);
        });

        // Preload critical assets
        const criticalAssets = [
            { href: '/css/styles.css', as: 'style' },
            { href: '/js/main.js', as: 'script' }
        ];

        criticalAssets.forEach(asset => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = asset.href;
            link.as = asset.as;
            if (asset.crossOrigin) link.crossOrigin = asset.crossOrigin;
            document.head.appendChild(link);
        });
    }

    /**
     * Setup analytics
     */
    setupAnalytics() {
        // Google Analytics 4 (if tracking ID is provided)
        if (window.gtag && window.GA_TRACKING_ID) {
            window.gtag('config', window.GA_TRACKING_ID, {
                page_title: document.title,
                page_location: window.location.href,
                game_name: 'Snake Game',
                game_version: '1.0.0'
            });
        }

        // Custom analytics events
        this.trackPageView();
        this.trackGameEvents();
    }

    /**
     * Track page view
     */
    trackPageView() {
        const pageData = {
            title: document.title,
            url: window.location.href,
            referrer: document.referrer,
            timestamp: new Date().toISOString()
        };

        // Send to analytics service
        if (window.gtag) {
            window.gtag('event', 'page_view', pageData);
        }

        // Store locally for offline analytics
        this.storeAnalyticsEvent('page_view', pageData);
    }

    /**
     * Track game events
     */
    trackGameEvents() {
        // Track game start
        document.addEventListener('gameStart', (e) => {
            const eventData = {
                game_mode: e.detail.mode || 'classic',
                timestamp: new Date().toISOString()
            };

            if (window.gtag) {
                window.gtag('event', 'game_start', eventData);
            }

            this.storeAnalyticsEvent('game_start', eventData);
        });

        // Track game end
        document.addEventListener('gameEnd', (e) => {
            const eventData = {
                score: e.detail.score,
                game_mode: e.detail.mode || 'classic',
                duration: e.detail.duration,
                timestamp: new Date().toISOString()
            };

            if (window.gtag) {
                window.gtag('event', 'game_end', eventData);
            }

            this.storeAnalyticsEvent('game_end', eventData);
        });

        // Track high scores
        document.addEventListener('highScore', (e) => {
            const eventData = {
                score: e.detail.score,
                game_mode: e.detail.mode || 'classic',
                timestamp: new Date().toISOString()
            };

            if (window.gtag) {
                window.gtag('event', 'high_score', eventData);
            }

            this.storeAnalyticsEvent('high_score', eventData);
        });
    }

    /**
     * Store analytics event locally
     */
    storeAnalyticsEvent(eventType, data) {
        try {
            const analyticsData = JSON.parse(localStorage.getItem('snake_game_analytics') || '[]');
            analyticsData.push({
                type: eventType,
                data,
                timestamp: new Date().toISOString(),
                sessionId: this.getSessionId()
            });

            // Keep only last 1000 events
            if (analyticsData.length > 1000) {
                analyticsData.splice(0, analyticsData.length - 1000);
            }

            localStorage.setItem('snake_game_analytics', JSON.stringify(analyticsData));
        } catch (error) {
            console.warn('Failed to store analytics event:', error);
        }
    }

    /**
     * Get session ID
     */
    getSessionId() {
        let sessionId = sessionStorage.getItem('session_id');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('session_id', sessionId);
        }
        return sessionId;
    }

    /**
     * Start monitoring
     */
    startMonitoring() {
        // Monitor page visibility
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.trackEvent('page_hidden');
            } else {
                this.trackEvent('page_visible');
            }
        });

        // Monitor performance
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                list.getEntries().forEach((entry) => {
                    if (entry.entryType === 'navigation') {
                        this.trackPerformanceEntry(entry);
                    }
                });
            });

            observer.observe({ entryTypes: ['navigation'] });
        }

        // Monitor errors
        window.addEventListener('error', (event) => {
            this.trackError(event.error, {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno
            });
        });
    }

    /**
     * Track custom event
     */
    trackEvent(eventType, data = {}) {
        const eventData = {
            type: eventType,
            data,
            timestamp: new Date().toISOString()
        };

        if (window.gtag) {
            window.gtag('event', eventType, eventData);
        }

        this.storeAnalyticsEvent(eventType, eventData);
    }

    /**
     * Track performance entry
     */
    trackPerformanceEntry(entry) {
        const perfData = {
            domContentLoaded: entry.domContentLoadedEventEnd - entry.domContentLoadedEventStart,
            loadComplete: entry.loadEventEnd - entry.loadEventStart,
            totalTime: entry.loadEventEnd - entry.navigationStart,
            timestamp: new Date().toISOString()
        };

        this.performanceMetrics = perfData;

        if (window.gtag) {
            window.gtag('event', 'performance_metrics', perfData);
        }
    }

    /**
     * Track error
     */
    trackError(error, context = {}) {
        const errorData = {
            message: error.message,
            stack: error.stack,
            context,
            timestamp: new Date().toISOString()
        };

        if (window.gtag) {
            window.gtag('event', 'exception', errorData);
        }

        this.storeAnalyticsEvent('error', errorData);
    }

    /**
     * Update page title dynamically
     */
    updatePageTitle(title) {
        document.title = title;
        this.setMetaTag('og:title', title, 'property');
        this.setMetaTag('twitter:title', title);
    }

    /**
     * Update page description dynamically
     */
    updatePageDescription(description) {
        this.setMetaTag('description', description);
        this.setMetaTag('og:description', description, 'property');
        this.setMetaTag('twitter:description', description);
    }

    /**
     * Generate sitemap
     */
    generateSitemap() {
        const sitemap = {
            url: window.location.origin,
            lastmod: new Date().toISOString(),
            pages: [
                {
                    url: '/',
                    priority: '1.0',
                    changefreq: 'weekly'
                },
                {
                    url: '/?mode=classic',
                    priority: '0.8',
                    changefreq: 'monthly'
                },
                {
                    url: '/?mode=speed',
                    priority: '0.8',
                    changefreq: 'monthly'
                }
            ]
        };

        return sitemap;
    }

    /**
     * Get SEO status
     */
    getSEOStatus() {
        return {
            metaTags: Object.fromEntries(this.metaTags),
            structuredData: this.structuredData,
            socialMediaCards: this.socialMediaCards,
            performanceMetrics: this.performanceMetrics,
            analyticsEnabled: !!window.gtag
        };
    }

    /**
     * Optimize for sharing
     */
    optimizeForSharing(shareData = {}) {
        const { title, description, image } = shareData;

        if (title) this.updatePageTitle(title);
        if (description) this.updatePageDescription(description);
        if (image) {
            this.setMetaTag('og:image', image, 'property');
            this.setMetaTag('twitter:image', image);
        }

        // Update URL for sharing
        if (shareData.url) {
            this.setMetaTag('og:url', shareData.url, 'property');
        }
    }
}

// Export for use in other modules
export { SEOOptimizer };

// Auto-initialize if this script is loaded
if (typeof window !== 'undefined') {
    window.SEOOptimizer = SEOOptimizer;
}