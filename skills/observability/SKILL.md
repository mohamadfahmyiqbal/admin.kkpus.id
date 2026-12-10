---
name: observability
description: >-
  Observability skill covering logging, monitoring, metrics, tracing, and health checks for applications. Use when setting up logging/monitoring, configuring health checks, implementing metrics collection, or improving application observability.
license: MIT
metadata:
  author: Agent Skills Contributors
  version: "1.0.0"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# Observability

## Purpose

Provides guidance for implementing observability in applications. Covers logging, monitoring, metrics collection, distributed tracing, health checks, and alerting strategies.

## When to Apply

- Setting up logging and monitoring for applications
- Implementing health checks and status endpoints
- Collecting and analyzing metrics
- Implementing distributed tracing for microservices
- Troubleshooting production issues
- Improving application reliability and observability

## Key Areas

### Logging
- **Structured logging**: JSON format with key-value pairs
- **Log levels**: Error, warning, info, debug, trace
- **Correlation IDs**: Track requests across services
- **Log aggregation**: Use centralized systems (ELK, Splunk, Datadog)
- **Log rotation**: Avoid log file bloat

### Monitoring & Metrics
- **Prometheus metrics**: Expose metrics via `/metrics` endpoint
- **Grafana dashboards**: Visualize metrics and alerts
- **Key metrics**: Request rates, error rates, latency, CPU/memory usage
- **Alerting**: Set up alerts for critical thresholds

### Tracing
- **Distributed tracing**: Track requests across service boundaries
- **OpenTelemetry**: Standard for tracing across languages
- **Jaeger/Tempo**: Trace visualization tools

### Health Checks
- **Liveness probe**: Check if app is running
- **Readiness probe**: Check if app is ready to serve traffic
- **Custom endpoints**: `/health`, `/status`, `/metrics`

### Alerting
- **Threshold-based**: Alert on metric breaches
- **Anomaly detection**: Detect unusual patterns
- **Integration**: Alerts sent to Slack, PagerDuty, etc.

## Best Practices

- **Structured logs**: JSON with consistent keys
- **Context propagation**: Pass trace IDs through HTTP headers
- **Sampling**: For high-volume tracing, sample traces
- **Retention policies**: Manage log and metric retention
- **Security**: Avoid logging sensitive data (PII, tokens)
- **Performance**: Minimize logging/metric overhead

## Configuration Examples

### Prometheus Scrape Config
```yaml
scrape_configs:
  - job_name: 'myapp'
    static_configs:
      - targets: ['localhost:9090']
```

### Health Check Endpoint (Express.js)
```javascript
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: Date.now() });
});
```

### OpenTelemetry Setup (Node.js)
```javascript
const { Instrumentation } = require('@opentelemetry/api');
const { NodeTracerProvider } = require('@opentelemetry/sdk-trace-node');
const { SimpleSpanProcessor } = require('@opentelemetry/sdk-trace-base');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');

const provider = new NodeTracerProvider();
provider.addSpanProcessor(new SimpleSpanProcessor(new OTLPTraceExporter()));
require('@opentelemetry/instrumentation-node')(provider);
```

## References

- [Prometheus Monitoring](https://prometheus.io/docs/)
- [Grafana Dashboards](https://grafana.com/docs/grafana/latest/)
- [OpenTelemetry](https://opentelemetry.io/)
- [Jaeger Tracing](https://www.jaegertracing.io/)
- [ELK Stack](https://www.elastic.co/elk-stack)
- [Sentry for Error Tracking](https://sentry.io/)