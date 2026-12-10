---
name: db-admin
description: >-
  Database administration skill covering PostgreSQL and Azure Database for PostgreSQL. Includes connection management, query optimization, backup/restore, replication, partitioning, row-level security, JSONB handling, connection pooling, and Azure-specific features like managed identity and zone redundancy.
license: MIT
metadata:
  author: Agent Skills Contributors
  version: "1.0.0"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# Database Administration

## Purpose

Provides guidance for managing PostgreSQL and Azure Database for PostgreSQL deployments. Covers connection management, query optimization, backup/restore, replication, partitioning, row-level security, JSONB handling, connection pooling, and Azure-specific features.

## When to Apply

- Managing PostgreSQL or Azure Database for PostgreSQL instances
- Optimizing database queries and performance
- Configuring backup and restore strategies
- Setting up replication and high availability
- Implementing row-level security (RLS)
- Managing connection pooling and session handling
- Performing database migrations safely
- Configuring Azure-specific features like managed identity and zone redundancy

## Key Areas

### Connection Management
- **Connection pooling**: Use PgBouncer or built-in pooling
- **Connection limits**: Monitor `max_connections`, set appropriate values
- **SSL/TLS**: Enforce encrypted connections
- **Azure-specific**: Use managed identity for authentication, configure firewall rules

### Query Optimization
- **EXPLAIN ANALYZE**: Analyze query execution plans
- **Index usage**: Ensure proper indexes for WHERE, JOIN, ORDER BY
- **Query patterns**: Optimize for common access patterns
- **Azure-specific**: Use Azure Database insights for performance analysis

### Backup & Restore
- **PostgreSQL**: Use `pg_dump` for logical backups, `pg_basebackup` for physical
- **Azure**: Use Azure portal backup, point-in-time restore, automated backups
- **PITR**: Physical base backup + WAL archiving for point-in-time recovery
- **Azure-specific**: Use `az postgres flexible-server backup` or portal backup settings

### Replication & High Availability
- **Physical replication**: Set up streaming replication
- **Logical replication**: Replicate specific tables
- **Azure**: Use read replicas, zone redundancy, failover groups
- **Azure-specific**: Configure `zone-redundant` option, use `az horizondb` for parameter groups

### Partitioning
- **Declarative partitioning**: Use native PostgreSQL partitioning (range/list/hash)
- **pg_partman**: For automated partition management
- **Azure**: Supports native partitioning, check version compatibility
- **Azure-specific**: Consider managed partitioning features

### Row-Level Security (RLS)
- **CREATE POLICY**: Define policies for SELECT, INSERT, UPDATE, DELETE
- **Session variables**: Use `current_setting()` for tenant ID
- **Azure**: Supports RLS on managed PostgreSQL

### JSONB Handling
- **JSONB operators**: Use `->`, `->>`, `@>`, `?`, `?&`, `?|`
- **GIN indexes**: Optimize JSONB queries
- **Azure**: Same as PostgreSQL, but check version support

### Connection Pooling
- **PgBouncer**: Use in production for connection pooling
- **Pool modes**: Transaction pooling (default), statement pooling
- **Azure**: Built-in PgBouncer with configurable settings

### Azure-Specific Features
- **Managed Identity**: Use Azure AD authentication for PostgreSQL
- **Zone redundancy**: Enable for high availability
- **Automated backups**: Configure backup retention and point-in-time restore
- **Flexible Server parameters**: Modify `max_connections`, `shared_buffers`, etc. via control plane
- **Azure HorizonDB**: Parameter groups, read replicas, backup policies

## Configuration Examples

### Connection String (PostgreSQL)
```bash
postgresql://username:password@host:5432/database?sslmode=require
```

### Azure PostgreSQL Connection (CLI)
```bash
az postgres flexible-server list --resource-group my-rg --query "[].{name:name, resourceGroup:resourceGroup, location:location}" -o table
```

### Backup Configuration (Azure)
```bash
az postgres flexible-server backup create \
  --resource-group my-rg \
  --server-name my-server \
  --database mydb \
  --backup-retention Days 7 \
  --backup-hot-standby-enabled true
```

## References

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Azure Database for PostgreSQL](https://learn.microsoft.com/en-us/azure/azure-sql/database/)
- [pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html)
- [pg_basebackup](https://www.postgresql.org/docs/current/app-pgbasebackup.html)
- [Azure Database for PostgreSQL Backup](https://learn.microsoft.com/en-us/azure/azure-sql/database/backup-restore-overview)
- [Replication in PostgreSQL](https://www.postgresql.org/docs/current/continuous-archiving.html)
- [Row Level Security](https://www.postgresql.org/docs/current/ddl-rls.html)
- [JSONB Operators](https://www.postgresql.org/docs/current/functions-jsonb.html)
- [PgBouncer](https://www.pgbouncer.org/)