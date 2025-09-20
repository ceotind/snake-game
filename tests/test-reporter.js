/**
 * Snake Game - Test Reporter and Validation
 * Generates comprehensive test reports and validates game functionality
 */

class TestReporter {
    constructor() {
        this.reports = [];
        this.currentReport = null;
    }

    /**
     * Create a new test report
     */
    createReport(name, testSuite, browserInfo, deviceInfo) {
        this.currentReport = {
            id: this.generateReportId(),
            name,
            timestamp: new Date().toISOString(),
            browser: browserInfo,
            device: deviceInfo,
            testSuite: testSuite,
            results: {
                total: 0,
                passed: 0,
                failed: 0,
                skipped: 0,
                errors: []
            },
            performance: {
                startTime: performance.now(),
                endTime: null,
                duration: 0
            },
            categories: {},
            recommendations: []
        };

        return this.currentReport;
    }

    /**
     * Generate unique report ID
     */
    generateReportId() {
        return `test-report-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Record test result
     */
    recordTestResult(testName, status, duration, error = null, category = 'general') {
        if (!this.currentReport) {
            throw new Error('No active report. Call createReport() first.');
        }

        const result = {
            name: testName,
            status,
            duration,
            error: error ? error.message : null,
            category,
            timestamp: new Date().toISOString()
        };

        this.currentReport.results.total++;

        switch (status) {
            case 'passed':
                this.currentReport.results.passed++;
                break;
            case 'failed':
                this.currentReport.results.failed++;
                this.currentReport.results.errors.push(result);
                break;
            case 'skipped':
                this.currentReport.results.skipped++;
                break;
        }

        // Track by category
        if (!this.currentReport.categories[category]) {
            this.currentReport.categories[category] = {
                total: 0,
                passed: 0,
                failed: 0,
                skipped: 0
            };
        }

        this.currentReport.categories[category].total++;
        this.currentReport.categories[category][status]++;

        return result;
    }

    /**
     * Finalize current report
     */
    finalizeReport() {
        if (!this.currentReport) {
            throw new Error('No active report to finalize.');
        }

        this.currentReport.performance.endTime = performance.now();
        this.currentReport.performance.duration =
            this.currentReport.performance.endTime - this.currentReport.performance.startTime;

        this.generateRecommendations();
        this.reports.push(this.currentReport);
        const report = this.currentReport;
        this.currentReport = null;
        return report;
    }

    /**
     * Generate recommendations based on test results
     */
    generateRecommendations() {
        if (!this.currentReport) return;

        const { results, categories } = this.currentReport;
        const recommendations = [];

        // Overall success rate
        const successRate = (results.passed / results.total) * 100;

        if (successRate < 80) {
            recommendations.push({
                type: 'critical',
                message: 'Low overall test success rate. Immediate attention required.',
                action: 'Review and fix failing tests'
            });
        } else if (successRate < 95) {
            recommendations.push({
                type: 'warning',
                message: 'Moderate test success rate. Some tests are failing.',
                action: 'Investigate and resolve test failures'
            });
        }

        // Category-specific recommendations
        Object.entries(categories).forEach(([category, stats]) => {
            const categorySuccessRate = (stats.passed / stats.total) * 100;

            if (categorySuccessRate < 80) {
                recommendations.push({
                    type: 'error',
                    category,
                    message: `${category} tests have low success rate (${categorySuccessRate.toFixed(1)}%)`,
                    action: `Focus on fixing ${category} functionality`
                });
            }
        });

        // Performance recommendations
        if (this.currentReport.performance.duration > 60000) { // 60 seconds
            recommendations.push({
                type: 'performance',
                message: 'Test execution took too long',
                action: 'Optimize test performance or split into smaller batches'
            });
        }

        // Browser-specific recommendations
        if (this.currentReport.browser) {
            if (this.currentReport.browser.name === 'Internet Explorer') {
                recommendations.push({
                    type: 'warning',
                    message: 'Testing on Internet Explorer - consider modern browser testing',
                    action: 'Test primarily on modern browsers (Chrome, Firefox, Safari, Edge)'
                });
            }

            if (this.currentReport.browser.compatibilityScore < 50) {
                recommendations.push({
                    type: 'critical',
                    message: 'Poor browser compatibility detected',
                    action: 'Update browser or use polyfills for missing features'
                });
            }
        }

        this.currentReport.recommendations = recommendations;
    }

    /**
     * Generate HTML report
     */
    generateHTMLReport(report) {
        const successRate = ((report.results.passed / report.results.total) * 100).toFixed(1);

        let html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Snake Game Test Report - ${report.name}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
        }
        .header h1 {
            margin: 0;
            font-size: 2.5em;
        }
        .header .subtitle {
            margin: 10px 0 0 0;
            opacity: 0.9;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8f9fa;
        }
        .metric {
            text-align: center;
            padding: 20px;
            border-radius: 8px;
            background: white;
        }
        .metric-value {
            font-size: 2em;
            font-weight: bold;
            margin: 10px 0;
        }
        .metric-label {
            color: #666;
            font-size: 0.9em;
        }
        .success { color: #28a745; }
        .warning { color: #ffc107; }
        .error { color: #dc3545; }
        .categories {
            padding: 30px;
        }
        .category {
            margin-bottom: 30px;
            border: 1px solid #e9ecef;
            border-radius: 8px;
            overflow: hidden;
        }
        .category-header {
            background: #f8f9fa;
            padding: 15px 20px;
            border-bottom: 1px solid #e9ecef;
        }
        .category-body {
            padding: 20px;
        }
        .test-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #f1f3f4;
        }
        .test-item:last-child {
            border-bottom: none;
        }
        .test-name {
            flex: 1;
        }
        .test-status {
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.8em;
            font-weight: bold;
        }
        .status-passed { background: #d4edda; color: #155724; }
        .status-failed { background: #f8d7da; color: #721c24; }
        .status-skipped { background: #fff3cd; color: #856404; }
        .recommendations {
            padding: 30px;
            background: #f8f9fa;
        }
        .recommendation {
            padding: 15px;
            margin-bottom: 10px;
            border-radius: 8px;
            border-left: 4px solid #007bff;
        }
        .recommendation.critical {
            border-left-color: #dc3545;
            background: #f8d7da;
        }
        .recommendation.warning {
            border-left-color: #ffc107;
            background: #fff3cd;
        }
        .recommendation.error {
            border-left-color: #dc3545;
            background: #f8d7da;
        }
        .recommendation.performance {
            border-left-color: #17a2b8;
            background: #d1ecf1;
        }
        .footer {
            padding: 20px 30px;
            background: #343a40;
            color: white;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Snake Game Test Report</h1>
            <div class="subtitle">${report.name}</div>
            <div class="subtitle">Generated on ${new Date(report.timestamp).toLocaleString()}</div>
        </div>

        <div class="summary">
            <div class="metric">
                <div class="metric-value ${successRate >= 80 ? 'success' : successRate >= 60 ? 'warning' : 'error'}">
                    ${successRate}%
                </div>
                <div class="metric-label">Success Rate</div>
            </div>
            <div class="metric">
                <div class="metric-value">${report.results.total}</div>
                <div class="metric-label">Total Tests</div>
            </div>
            <div class="metric">
                <div class="metric-value success">${report.results.passed}</div>
                <div class="metric-label">Passed</div>
            </div>
            <div class="metric">
                <div class="metric-value ${report.results.failed > 0 ? 'error' : 'success'}">${report.results.failed}</div>
                <div class="metric-label">Failed</div>
            </div>
            <div class="metric">
                <div class="metric-value">${Math.round(report.performance.duration / 1000)}s</div>
                <div class="metric-label">Duration</div>
            </div>
        </div>

        <div class="categories">
            <h2>Test Categories</h2>
`;

        // Add category sections
        Object.entries(report.categories).forEach(([category, stats]) => {
            const categorySuccessRate = ((stats.passed / stats.total) * 100).toFixed(1);
            html += `
            <div class="category">
                <div class="category-header">
                    <strong>${category.charAt(0).toUpperCase() + category.slice(1)}</strong>
                    (${stats.passed}/${stats.total} - ${categorySuccessRate}%)
                </div>
                <div class="category-body">
                    <div class="test-item">
                        <span class="test-name">Passed</span>
                        <span class="test-status status-passed">${stats.passed}</span>
                    </div>
                    <div class="test-item">
                        <span class="test-name">Failed</span>
                        <span class="test-status status-failed">${stats.failed}</span>
                    </div>
                    <div class="test-item">
                        <span class="test-name">Skipped</span>
                        <span class="test-status status-skipped">${stats.skipped}</span>
                    </div>
                </div>
            </div>
            `;
        });

        html += `
        </div>

        <div class="recommendations">
            <h2>Recommendations</h2>
`;

        // Add recommendations
        if (report.recommendations.length === 0) {
            html += '<p>✅ No specific recommendations. All tests passed successfully!</p>';
        } else {
            report.recommendations.forEach(rec => {
                const typeClass = rec.type;
                html += `
                <div class="recommendation ${typeClass}">
                    <strong>${rec.type.toUpperCase()}:</strong> ${rec.message}
                    <br><em>Action: ${rec.action}</em>
                </div>
                `;
            });
        }

        html += `
        </div>

        <div class="footer">
            <p>Snake Game Test Report - Generated by Automated Test Suite</p>
            <p>Report ID: ${report.id}</p>
        </div>
    </div>
</body>
</html>
        `;

        return html;
    }

    /**
     * Generate JSON report
     */
    generateJSONReport(report) {
        return JSON.stringify(report, null, 2);
    }

    /**
     * Save report to file
     */
    saveReport(report, format = 'html') {
        const filename = `test-report-${report.id}.${format}`;
        let content;

        if (format === 'html') {
            content = this.generateHTMLReport(report);
        } else if (format === 'json') {
            content = this.generateJSONReport(report);
        } else {
            throw new Error(`Unsupported format: ${format}`);
        }

        // Create download link
        const blob = new Blob([content], { type: format === 'html' ? 'text/html' : 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        return filename;
    }

    /**
     * Get all reports
     */
    getAllReports() {
        return this.reports;
    }

    /**
     * Get report by ID
     */
    getReportById(id) {
        return this.reports.find(report => report.id === id);
    }
}

/**
 * Test validation utilities
 */
class TestValidator {
    constructor() {
        this.validationRules = [];
    }

    /**
     * Add validation rule
     */
    addRule(name, validatorFunction, severity = 'error') {
        this.validationRules.push({
            name,
            validatorFunction,
            severity
        });
    }

    /**
     * Validate test results
     */
    validate(report) {
        const issues = [];

        for (const rule of this.validationRules) {
            try {
                const result = rule.validatorFunction(report);
                if (!result.valid) {
                    issues.push({
                        rule: rule.name,
                        severity: rule.severity,
                        message: result.message,
                        details: result.details
                    });
                }
            } catch (error) {
                issues.push({
                    rule: rule.name,
                    severity: 'error',
                    message: `Validation rule failed: ${error.message}`,
                    details: error
                });
            }
        }

        return issues;
    }
}

// Initialize validation rules
const validator = new TestValidator();

// Add validation rules
validator.addRule('minimum-success-rate', (report) => {
    const successRate = (report.results.passed / report.results.total) * 100;
    return {
        valid: successRate >= 80,
        message: `Success rate ${successRate.toFixed(1)}% is below minimum threshold of 80%`,
        details: { successRate, threshold: 80 }
    };
}, 'error');

validator.addRule('no-critical-failures', (report) => {
    const criticalFailures = report.results.errors.filter(error =>
        error.category === 'critical' || error.name.includes('initialization')
    );
    return {
        valid: criticalFailures.length === 0,
        message: `${criticalFailures.length} critical test failures detected`,
        details: { criticalFailures }
    };
}, 'critical');

validator.addRule('performance-acceptable', (report) => {
    const maxDuration = 120000; // 2 minutes
    return {
        valid: report.performance.duration <= maxDuration,
        message: `Test duration ${report.performance.duration}ms exceeds maximum of ${maxDuration}ms`,
        details: { duration: report.performance.duration, maxDuration }
    };
}, 'warning');

validator.addRule('browser-compatibility', (report) => {
    if (!report.browser) return { valid: true };

    const score = report.browser.compatibilityScore || 0;
    return {
        valid: score >= 70,
        message: `Browser compatibility score ${score} is below recommended threshold of 70`,
        details: { score, threshold: 70 }
    };
}, 'warning');

// Export for use in other modules
export { TestReporter, TestValidator, validator };

// Auto-generate test report if this script is loaded directly
if (typeof window !== 'undefined' && window.location) {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('generateReport') === 'true') {
        document.addEventListener('DOMContentLoaded', () => {
            const reporter = new TestReporter();
            const validator = new TestValidator();

            // Get test results from global scope (set by test runners)
            if (window.testResults) {
                const report = reporter.createReport(
                    'Manual Test Report',
                    window.testResults,
                    window.browserInfo || null,
                    window.deviceInfo || null
                );

                // Record test results
                window.testResults.forEach(result => {
                    reporter.recordTestResult(
                        result.name,
                        result.status,
                        result.duration || 0,
                        result.error ? new Error(result.error) : null,
                        result.category || 'general'
                    );
                });

                const finalReport = reporter.finalizeReport();

                // Validate report
                const issues = validator.validate(finalReport);
                if (issues.length > 0) {
                    console.warn('⚠️ Validation issues found:', issues);
                }

                // Save report
                reporter.saveReport(finalReport, 'html');
                console.log('📄 Test report generated and downloaded');
            }
        });
    }
}