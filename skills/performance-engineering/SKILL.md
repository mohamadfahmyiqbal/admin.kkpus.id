---
name: performance-engineering
description: >-
  Performance engineering skill covering profiling, benchmarking, performance testing, load testing, and optimization techniques for applications and databases. Use when identifying performance bottlenecks, optimizing code or queries, conducting load tests, or improving system responsiveness.
license: MIT
metadata:
  author: Agent Skills Contributors
  version: "1.0.0"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# Performance Engineering

## Purpose

Provides guidance for identifying, measuring, and improving performance in applications and databases. Covers profiling, benchmarking, load testing, query optimization, and system tuning.

## When to Apply

- Identifying performance bottlenecks in code or infrastructure
- Optimizing slow queries, database operations, or API endpoints
- Conducting load testing or stress testing
- Improving system responsiveness and resource utilization
- Tuning application or server configuration for better throughput

## Key Areas

### Profiling
- **Application profiling**: Use tools like `perf`, `chrome://tracing`, `py-spy`, `perf`, `node --inspect` to identify CPU/memory bottlenecks
- **Database profiling**: Use `EXPLAIN ANALYZE`, `pg_stat_statements`, `Azure Database insights` to find slow queries
- **Frontend profiling**: Chrome DevTools Performance tab, Lighthouse audits

### Benchmarking
- **Microbenchmarks**: Measure isolated code paths (e.g., using `benchmark.js`, `criterion` in Rust)
- **Integration benchmarks**: Test complete workflows or API endpoints
- **Load testing**: Simulate real-world traffic to measure system behavior under load

### Load Testing
- **Tools**: k6, Locust, JMeter, Artillery
- **Scenario design**: Define realistic user journeys, ramp-up/ramp-down patterns
- **Metrics to track**: Requests per second, latency percentiles, error rates, resource utilization
- **Azure-specific**: Use Azure Load Testing (preview) for cloud-based load testing

### Query Optimization
- **Index usage**: Ensure proper indexes for WHERE, JOIN, ORDER BY, GROUP BY
- **EXPLAIN ANALYZE**: Analyze query plans, identify full scans, nested loops
- **Query patterns**: Optimize for common access patterns, denormalize if needed
- **Azure-specific**: Use Azure Database Query Performance Insight

### System Tuning
- **CPU/memory allocation**: Right-size VMs, adjust `max_connections`, `shared_buffers`
- **I/O optimization**: Use SSDs, proper disk layout, file system settings
- **Network**: Optimize TCP settings, reduce latency for distributed systems
- **Azure-specific**: Use Azure Monitor for resource utilization, configure autoscale

### Caching Strategies
- **Client-side caching**: Browser cache, CDN
- **Server-side caching**: In-memory caches (Redis, Memcached), HTTP caching headers
- **Database caching**: Query result caching, materialized views

## Performance Testing Workflow

1. **Identify bottleneck**: Use profiling to locate slow components
2. **Create baseline**: Measure performance before changes
3. **Implement fix**: Optimize code, queries, or configuration
4. **Re-measure**: Compare before/after using same benchmarks
5. **Validate**: Ensure functionality unchanged, test edge cases

## Best Practices

- **Measure before optimizing**: Don't guess, use data-driven approach
- **Focus on critical paths**: Optimize high-impact code paths first
- **Avoid premature optimization**: Ensure baseline performance is acceptable
- **Monitor continuously**: Use APM tools (Datadog, New Relic, Azure Monitor)
- **Automate performance checks**: Include in CI/CD pipelines

## Configuration Examples

### k6 Load Test Script (load-test.js)
```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '2m', target: 100 },  // ramp-up to 100 users
    { duration: '5m', target: 100 },  // stay at 100 users
    { duration: '2m', target: 0 },    // ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% of requests < 500ms
    http_reqs: ['rate>100'],          // 100+ requests per second
  },
};

export default function () {
  const res = http.get('https://api.example.com/endpoint');
  check(res, { 'status was 200': (r) => r.status === 200 });
  sleep(1);
}
```

### PostgreSQL EXPLAIN ANALYZE
```sql
EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 123;
-- Look for "Seq Scan" vs "Index Scan", high "Execution Time"
```

## References

- [k6 Load Testing](https://k6.io/docs/)
- [Locust Documentation](https://locust.io/en/stable/)
- [PostgreSQL Performance](https://www.postgresql.org/docs/current/performance.html)
- [Azure Load Testing](https://learn.microsoft.com/en-us/azure/load-testing/)
- [Profiling Tools](https://www.perf.org/)
- [Node.js Performance](https://nodejs.org/api/profiler.html)
- [Database Indexing Guide](https://www.postgresql.org/docs/current/indexes.html)