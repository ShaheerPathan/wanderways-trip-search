# Decision note: run WanderWays Trip Search with Docker Compose on one laptop

**Date:** 7 December 2026
**Status:** Accepted for the current stage (development and demos with sample data)

## The decision

We run the whole trip-search stack - Nginx, the Node.js API and PostgreSQL - as three containers
on one laptop, started with one command: `docker compose up -d --build`.

```
laptop :8080 ──> nginx ──> api:3000 ──> db:5432 (volume: pgdata)
```

Only Nginx has a port open on the laptop. The API and the database are reachable only inside the
Compose network.

## The alternative we compared it with

A **hosted platform**: for example the API on a managed container service (such as AWS ECS/Fargate,
Google Cloud Run or Render), PostgreSQL as a managed database (such as Amazon RDS or Cloud SQL), and
the provider's load balancer in front instead of our own Nginx.

## How they compare

| What matters                  | Compose on one laptop (chosen)                         | Hosted platform                                       |
|-------------------------------|--------------------------------------------------------|-------------------------------------------------------|
| Time for a new developer      | Minutes: install Docker, clone, one command            | Needs a cloud account, permissions and setup first    |
| Cost                          | Free                                                   | Monthly bill for compute, database and traffic        |
| Same setup for everyone       | Yes - versions pinned in Dockerfile and Compose file   | Yes, but each developer usually shares one environment |
| Works offline                 | Yes, after the first image download                    | No                                                    |
| Who can use it                | Only the person on that laptop                         | Anyone with the URL - WanderWays staff could use it   |
| If the laptop sleeps or dies  | The service is gone; data lives only on that laptop    | Keeps running; provider restarts failed containers    |
| Backups                       | None unless we add them (`down -v` deletes the data)   | Automatic database backups and restore                |
| HTTPS, scaling, monitoring    | Not set up; one copy of each service                   | Built in or a few clicks away                         |
| Moving to Kubernetes later    | Easy: same images, health checks map to probes         | Depends on the provider; may need rework              |

## The trade-off, in plain words

We chose **speed, zero cost and an identical setup for every developer** over
**availability, real users and data safety**.

That is the right trade for now: all the data is generated sample trips, nobody outside the team
needs to use the service yet, and the brief asks for something a new developer can start in minutes.
What we give up is that the stack only exists while one laptop is running it. There are no
backups, no HTTPS and no way for WanderWays staff to reach it.

## When we should revisit this

Move to a hosted platform (or Kubernetes) when any of these become true:

- WanderWays staff need to use the search themselves, not just watch a demo.
- The data is real or must not be lost (then we need backups and a managed database).
- The service must stay up when a developer's laptop is off.

The move is cheap because the pieces are already split the right way: the API image is built once
and reused, configuration comes from environment variables (`PG*`, `POSTGRES_*`), and each service
has a health check that becomes a Kubernetes readiness/liveness probe. The pieces that change are
the ones a platform replaces: Nginx becomes the platform's load balancer or ingress, the `pgdata`
volume becomes a managed database, and the seed script runs once as a migration job.
