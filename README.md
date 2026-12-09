# Magento 2.4.7 + React Storefront
## Complete Docker & AWS EC2 Deployment Guide

A full-stack e-commerce project using **Magento Open Source 2.4.7** as the backend and **React 18** as the storefront. The application is containerized using Docker Compose and deployed on an Ubuntu server hosted on AWS EC2.

This repository is also a practical DevOps demonstration covering Linux administration, Git, Docker, container networking, persistent volumes, Nginx reverse proxy, application configuration, and cloud deployment.
and also added the CI/CD for workflow automation
---

## Table of Contents

1. Project Overview
2. Architecture
3. Technology Stack
4. Project Directory Structure
5. Prerequisites
6. Launch an AWS EC2 Instance
7. Connect to Ubuntu Using SSH
8. Update Ubuntu
9. Install Docker and Docker Compose
10. Configure Linux for Magento and OpenSearch
11. Clone the GitHub Repository
12. Configure Environment Variables
13. Understand Docker Compose
14. Build Docker Images
15. Start the Containers
16. Install Magento
17. Configure and Build the React Storefront
18. Configure Magento Static Content
19. Configure File Permissions
20. Access the Application
21. Verify the Deployment
22. Useful Docker Commands
23. Git and GitHub Commands
24. Troubleshooting
25. Security Best Practices
26. Maintenance and Data Backup
27. Future Improvements
28. Author and References

---

# 1. Project Overview

The purpose of this project is to build and deploy a complete e-commerce application with separate backend and frontend components.

### Main Features

- Magento Open Source 2.4.7 backend.
- React-based storefront.
- Magento GraphQL API integration.
- Customer registration and login.
- Magento Admin dashboard.
- MariaDB database.
- OpenSearch product search.
- Redis caching and session management.
- Nginx reverse proxy.
- Mailpit for local email testing.
- Docker Compose orchestration.
- AWS EC2 hosting.

### Deployment Objectives

This project demonstrates how to:

- Containerize a full-stack application.
- Run multiple services using Docker Compose.
- Connect containers through an internal Docker network.
- Store database data using persistent Docker volumes.
- Configure Nginx as a reverse proxy.
- Deploy an application on AWS EC2.
- Manage application configuration through environment variables.
- Use Git and GitHub for version control.

# 2. Architecture

The application uses a multi-container architecture.

```text
                      INTERNET
                         |
                         |
                    AWS EC2
                    Port 80
                         |
                         v
                NGINX REVERSE PROXY
                         |
                +--------+--------+
                |                 |
                v                 v
         MAGENTO BACKEND     REACT STOREFRONT
                |                 |
             PHP-FPM            NGINX
                |
        +-------+--------+
        |       |        |
        v       v        v
     MariaDB OpenSearch Redis
        |
        v
   Persistent Volumes

              Mailpit
        Local Email Testing
```

### How the Architecture Works

1. A visitor accesses the application using the EC2 public IP.
2. Nginx receives the HTTP request on port 80.
3. Requests for `/store/` are forwarded to the React storefront.
4. Other Magento application requests are processed through PHP-FPM.
5. Magento communicates with MariaDB for database operations.
6. Magento uses OpenSearch for catalog search.
7. Redis handles caching and sessions.
8. Docker volumes preserve important service data.
9. Mailpit captures development emails when configured.

# 3. Technology Stack

| Technology | Version / Image | Purpose |
|---|---|---|
| Magento | 2.4.7 | E-commerce backend |
| PHP | 8.3 | Application runtime |
| React | 18 | Frontend |
| Vite | 5 | Frontend build tool |
| MariaDB | 10.6 | Database |
| OpenSearch | 2.12.0 | Search engine |
| Redis | 7.2 | Cache and sessions |
| Nginx | 1.25 / 1.27 | Web server and reverse proxy |
| Docker | 29.x | Containerization |
| Docker Compose | 2.x | Container orchestration |
| Ubuntu | 22.04 or later | Server operating system |
| AWS EC2 | Ubuntu instance | Cloud hosting |

The versions above describe this project's development configuration. Always check the compatibility of the exact Magento patch release before upgrading components.

Official Magento 2.4.7 release notes:
https://experienceleague.adobe.com/en/docs/commerce-operations/release/notes/magento-open-source/2-4-7

# 4. Project Directory Structure

```text
magento-react-storefront-docker/
│
├── app/
│   ├── app/
│   │   └── etc/
│   ├── bin/
│   ├── composer.json
│   ├── composer.lock
│   ├── pub/
│   └── ...
│
├── store/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── php/
│   ├── Dockerfile
│   └── magento.ini
│
├── nginx/
│   └── default.conf
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

### Explanation of Important Files

| File / Directory | Purpose |
|---|---|
| `docker-compose.yml` | Defines all Docker services, networks, volumes and environment configuration |
| `app/` | Magento application source code |
| `app/composer.json` | Defines Magento PHP dependencies |
| `app/composer.lock` | Locks the installed PHP dependency versions |
| `php/Dockerfile` | Builds the custom PHP-FPM image |
| `php/magento.ini` | Configures PHP settings |
| `nginx/default.conf` | Configures the main reverse proxy and Magento routing |
| `store/` | React storefront source code |
| `store/Dockerfile` | Builds and serves the React application |
| `store/nginx.conf` | Configures Nginx for the React application |
| `.env.example` | Example environment variables without real secrets |
| `.gitignore` | Prevents sensitive and generated files from being uploaded |

# 5. Prerequisites

Before beginning, you should understand the following basics:

- Linux terminal commands.
- Git and GitHub fundamentals.
- Docker images and containers.
- Docker Compose.
- Basic networking and ports.
- Environment variables.
- AWS EC2 and security groups.

### Recommended EC2 Resources

For a development deployment:

- Ubuntu 22.04 or 24.04.
- At least 8 GB RAM; 16 GB is preferable.
- At least 30 GB storage; more is recommended.
- An appropriate EC2 instance size for Magento and OpenSearch.

Magento and OpenSearch can be memory-intensive. A small instance may experience out-of-memory errors.

# 6. Launch an AWS EC2 Instance

1. Log in to the AWS Management Console.
2. Open EC2.
3. Select **Launch Instance**.
4. Enter a name, such as `Magento-Docker-Server`.
5. Select Ubuntu Server 22.04 or 24.04 LTS.
6. Select an instance type with sufficient memory.
7. Create or select a key pair.
8. Configure the root EBS volume with sufficient storage.
9. Configure the security group.

### Security Group Inbound Rules

| Type | Port | Source |
|---|---:|---|
| SSH | 22 | Your IP address only |
| HTTP | 80 | 0.0.0.0/0 |
| HTTPS | 443 | 0.0.0.0/0 |

Do not expose MariaDB, Redis, or OpenSearch publicly.

Mailpit's web interface should also remain restricted to trusted access.

After launching the instance, note its public IPv4 address.

# 7. Connect to Ubuntu Using SSH

From a Linux or macOS terminal:

```bash
chmod 400 your-key.pem
```

This restricts access to your private key.

Connect:

```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

Replace the key filename and IP address with your actual values.

For Windows, PuTTY can be used with a compatible `.ppk` private key.

# 8. Update Ubuntu

Update the package index:

```bash
sudo apt update
```

Upgrade installed packages:

```bash
sudo apt upgrade -y
```

Install basic utilities:

```bash
sudo apt install -y git curl wget unzip nano ca-certificates
```

Verify Git:

```bash
git --version
```

Check disk space:

```bash
df -h
```

Check memory:

```bash
free -h
```

**Why?** Keeping Ubuntu updated and checking available resources helps prevent installation and runtime problems.

# 9. Install Docker and Docker Compose

### Step 1: Remove conflicting packages

```bash
sudo apt remove -y docker.io docker-doc docker-compose podman-docker containerd runc
```

This removes potentially conflicting Docker packages installed from other sources. Skip this if you already have a working Docker installation you need to preserve.

### Step 2: Add Docker's official GPG key

```bash
sudo install -m 0755 -d /etc/apt/keyrings
```

```bash
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
-o /etc/apt/keyrings/docker.asc
```

```bash
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

### Step 3: Add the Docker repository

```bash
echo \
"deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
$(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

### Step 4: Install Docker Engine and Compose

```bash
sudo apt update
```

```bash
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

### Step 5: Start Docker

```bash
sudo systemctl enable --now docker
```

### Step 6: Allow the Ubuntu user to run Docker commands

```bash
sudo usermod -aG docker $USER
```

Refresh group membership:

```bash
newgrp docker
```

This avoids needing `sudo` before every Docker command.

### Step 7: Verify installation

```bash
docker --version
```

```bash
docker compose version
```

```bash
docker run hello-world
```

If the test succeeds, Docker is installed correctly.

Official Docker installation guide:
https://docs.docker.com/engine/install/ubuntu/

# 10. Configure Linux for Magento and OpenSearch

OpenSearch requires a higher virtual memory map limit.

Set it temporarily:

```bash
sudo sysctl -w vm.max_map_count=262144
```

Make it persistent:

```bash
echo "vm.max_map_count=262144" | \
sudo tee /etc/sysctl.d/99-magento.conf
```

Apply:

```bash
sudo sysctl --system
```

Redis memory overcommit can also be enabled:

```bash
sudo sysctl -w vm.overcommit_memory=1
```

Make it persistent:

```bash
echo "vm.overcommit_memory=1" | \
sudo tee /etc/sysctl.d/99-redis.conf
```

Verify:

```bash
sysctl vm.max_map_count
sysctl vm.overcommit_memory
```

Expected values:

```text
vm.max_map_count = 262144
vm.overcommit_memory = 1
```

# 11. Clone the GitHub Repository

Create a project directory if needed:

```bash
cd /home/ubuntu
```

Clone the repository:

```bash
git clone https://github.com/minhajpanjtan64/magento-react-storefront-docker.git
```

Enter the project directory:

```bash
cd magento-react-storefront-docker
```

Verify:

```bash
pwd
ls -la
```

**What does `git clone` do?**

It downloads the source code from GitHub into a new directory. You are now working with a copy of the project.

# 12. Configure Environment Variables

The project uses a `.env` file to keep configuration values separate from application code.

Create your local environment file:

```bash
cp .env.example .env
```

Protect it:

```bash
chmod 600 .env
```

Open it:

```bash
nano .env
```

Example configuration:

```env
BASE_URL=http://YOUR_EC2_PUBLIC_IP/

DB_ROOT_PASSWORD=CHANGE_TO_A_STRONG_PASSWORD
DB_NAME=magento
DB_USER=magento
DB_PASSWORD=CHANGE_TO_ANOTHER_STRONG_PASSWORD

ADMIN_FIRSTNAME=Store
ADMIN_LASTNAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_USER=storeadmin
ADMIN_PASSWORD=CHANGE_TO_A_STRONG_ADMIN_PASSWORD
ADMIN_URI=admin
```

Replace:

- `YOUR_EC2_PUBLIC_IP` with your EC2 public IP.
- Database passwords with strong unique passwords.
- Admin email with your own email.
- Admin password with a strong password.
- Admin URI with a private, non-obvious path.

Save and exit Nano:

- Press `Ctrl + O`.
- Press `Enter`.
- Press `Ctrl + X`.

Verify permissions:

```bash
ls -l .env
```

**Important:** Never upload `.env` or Magento's generated `app/app/etc/env.php` to GitHub. The `.gitignore` file is designed to exclude these files.

# 13. Understand Docker Compose

The `docker-compose.yml` file defines the services that make up the application.

This project uses:

| Service | Purpose |
|---|---|
| `db` | Stores Magento data in MariaDB |
| `opensearch` | Provides catalog search |
| `redis` | Provides caching and session storage |
| `phpfpm` | Executes Magento PHP code |
| `store` | Serves the React storefront |
| `nginx` | Routes incoming web requests |
| `mailpit` | Captures development emails |

### Important Docker Compose Concepts

**Image:** A packaged filesystem and configuration used to create containers.

**Container:** A running or stopped instance of an image.

**Volume:** Persistent storage that can survive container replacement.

**Network:** Allows containers to communicate with one another.

**Environment variables:** Supply configuration without hardcoding secrets into application files.

### Inspect the Compose configuration

```bash
docker compose config --services
```

This displays the services defined in the Compose file.

Validate the configuration:

```bash
docker compose config
```

Do not share the full resolved configuration publicly if it contains sensitive values.

# 14. Build Docker Images

Build the custom application images:

```bash
docker compose build
```

To force a fresh build:

```bash
docker compose build --no-cache
```

The build process uses:

- `php/Dockerfile` for the custom PHP-FPM image.
- `store/Dockerfile` for the React application.

Check available images:

```bash
docker images
```

**What happens here?**

Docker reads each Dockerfile, installs the required dependencies, and creates images that can be used to run containers.

# 15. Start the Containers

Start all services in the background:

```bash
docker compose up -d
```

The `-d` option runs containers in detached mode.

Check their status:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

View logs for one service:

```bash
docker compose logs -f nginx
```

Stop viewing logs with `Ctrl + C`. This does not stop the containers.

If a service fails, inspect its logs before continuing.

# 16. Install Magento

This section applies to a **fresh installation** with an empty database and no existing Magento `env.php`.

Do not repeat the installation command on an existing store.

### Step 1: Install Composer dependencies

Run:

```bash
docker compose exec phpfpm composer install
```

Composer reads `composer.json` and `composer.lock` and installs the required PHP packages.

### Step 2: Load environment variables in the Ubuntu shell

```bash
set -a
source .env
set +a
```

The `set -a` command exports the variables loaded from `.env` so they can be passed to the installation command.

### Step 3: Run Magento installation

```bash
docker compose exec phpfpm php bin/magento setup:install \
--base-url="$BASE_URL" \
--db-host=db \
--db-name="$DB_NAME" \
--db-user="$DB_USER" \
--db-password="$DB_PASSWORD" \
--admin-firstname="$ADMIN_FIRSTNAME" \
--admin-lastname="$ADMIN_LASTNAME" \
--admin-email="$ADMIN_EMAIL" \
--admin-user="$ADMIN_USER" \
--admin-password="$ADMIN_PASSWORD" \
--backend-frontname="$ADMIN_URI" \
--language=en_US \
--currency=USD \
--timezone=Asia/Karachi \
--use-rewrites=1 \
--search-engine=opensearch \
--opensearch-host=opensearch \
--opensearch-port=9200 \
--opensearch-index-prefix=magento2 \
--opensearch-timeout=15 \
--cache-backend=redis \
--cache-backend-redis-server=redis \
--cache-backend-redis-db=0 \
--page-cache=redis \
--page-cache-redis-server=redis \
--page-cache-redis-db=1 \
--session-save=redis \
--session-save-redis-host=redis \
--session-save-redis-port=6379 \
--session-save-redis-db=2
```

The service names `db`, `redis`, and `opensearch` are Docker Compose service names. Containers use these names to communicate through their internal network.

The command configures:

- Magento database connection.
- Administrator account.
- Admin URL path.
- Store language, currency, and timezone.
- OpenSearch integration.
- Redis cache.
- Redis page cache.
- Redis sessions.

Wait for the installer to finish successfully.

### Step 4: Check Magento installation

```bash
docker compose exec phpfpm php bin/magento --version
```

The installation creates the Magento environment configuration at:

```text
app/app/etc/env.php
```

This file contains sensitive configuration and must remain excluded from Git.

# 17. Configure and Build the React Storefront

The React storefront is located in:

```text
store/
```

Important files:

- `store/src/App.jsx`: Main React application.
- `store/src/main.jsx`: React entry point.
- `store/src/styles.css`: Storefront styling.
- `store/package.json`: JavaScript dependencies.
- `store/vite.config.js`: Vite configuration.
- `store/Dockerfile`: React build and serving process.
- `store/nginx.conf`: React Nginx configuration.

The project uses Magento GraphQL to retrieve store and product data.

Example GraphQL query:

```graphql
{
  storeConfig {
    store_name
  }
}
```

Example product query:

```graphql
{
  products(search: "") {
    items {
      sku
      name
      url_key
    }
  }
}
```

The React application makes its requests through the Magento endpoint:

```text
/graphql
```

The storefront is served at:

```text
/store/
```

Build and start the React service:

```bash
docker compose build store
docker compose up -d store
```

The Dockerfile handles the frontend dependency installation and production build.

# 18. Configure Magento Static Content

Magento generates CSS, JavaScript, and other static assets.

Deploy the English locale:

```bash
docker compose exec -T phpfpm \
php bin/magento setup:static-content:deploy -f en_US
```

Flush Magento cache:

```bash
docker compose exec -T phpfpm \
php bin/magento cache:flush
```

Verify generated CSS files:

```bash
docker compose exec phpfpm \
ls -lh pub/static/frontend/Magento/luma/en_US/css/
```

The Nginx configuration must correctly handle Magento static paths, including versioned URLs such as:

```text
/static/version123456/frontend/...
```

The main Nginx configuration in `nginx/default.conf` contains the routing rules for Magento and React.

# 19. Configure File Permissions

Magento needs write access to specific runtime directories.

The following commands are based on this project's Ubuntu UID and PHP-FPM user configuration.

From the project root:

```bash
docker compose exec -T phpfpm \
chown -R 1000:33 var generated pub/static pub/media app/etc
```

Set directory permissions:

```bash
docker compose exec -T phpfpm sh -c '
find var generated pub/static pub/media app/etc \
-type d -exec chmod 2775 {} \;
'
```

Set file permissions:

```bash
docker compose exec -T phpfpm sh -c '
find var generated pub/static pub/media app/etc \
-type f -exec chmod 664 {} \;
'
```

Protect Magento environment configuration:

```bash
docker compose exec -T phpfpm \
chmod 640 app/etc/env.php
```

Test whether PHP-FPM can write to the Magento log directory:

```bash
docker compose exec -T --user www-data phpfpm php -r '
file_put_contents("var/log/permission-test.log", "OK");
unlink("var/log/permission-test.log");
echo "Write permission test passed\n";
'
```

Do not use unrestricted permissions such as `chmod -R 777` as a permanent solution.

# 20. Access the Application

Replace `YOUR_EC2_PUBLIC_IP` with your current EC2 public IP.

| Application | URL |
|---|---|
| Magento Homepage | `http://YOUR_EC2_PUBLIC_IP/` |
| React Storefront | `http://YOUR_EC2_PUBLIC_IP/store/` |
| Customer Login | `http://YOUR_EC2_PUBLIC_IP/customer/account/login/` |
| Customer Registration | `http://YOUR_EC2_PUBLIC_IP/customer/account/create/` |
| Magento Admin | `http://YOUR_EC2_PUBLIC_IP/YOUR_ADMIN_URI/` |
| Magento GraphQL | `http://YOUR_EC2_PUBLIC_IP/graphql` |
| Mailpit | `http://YOUR_EC2_PUBLIC_IP:8025/` |

Mailpit's URL works only when the service is running and access is permitted. Do not expose it publicly in a production deployment.

# 21. Verify the Deployment

Run these commands from the project root.

### Check all Docker containers

```bash
docker compose ps
```

All required services should be running.

### Check Magento Homepage

```bash
curl -I http://localhost/
```

An HTTP 200 response indicates the endpoint responded successfully.

### Check Customer Login

```bash
curl -I http://localhost/customer/account/login/
```

### Check Customer Registration

```bash
curl -I http://localhost/customer/account/create/
```

### Check React Storefront

```bash
curl -I http://localhost/store/
```

### Check Magento GraphQL

```bash
curl -sS -X POST http://localhost/graphql \
-H "Content-Type: application/json" \
-d '{"query":"{ storeConfig { store_name } }"}'
```

Expected response structure:

```json
{
  "data": {
    "storeConfig": {
      "store_name": "Default Store View"
    }
  }
}
```

### Check MariaDB

```bash
docker compose exec db mariadb-admin ping \
-h localhost -uroot \
-p"$(grep '^DB_ROOT_PASSWORD=' .env | cut -d '=' -f2-)" \
--silent
```

### Check Redis

```bash
docker compose exec redis redis-cli ping
```

Expected:

```text
PONG
```

### Check OpenSearch

```bash
docker compose exec opensearch \
curl -s http://localhost:9200
```

It should return JSON containing the OpenSearch cluster information.

### Check Nginx configuration

```bash
docker compose exec nginx nginx -t
```

Expected:

```text
syntax is ok
test is successful
```

**Important:** An HTTP 200 response confirms that a route responds. It does not by itself prove that product images, CSS, GraphQL product data, cart, or checkout work. Test these features in the browser as well.

# 22. Useful Docker Commands

### Container management

Start all services:

```bash
docker compose up -d
```

Stop services:

```bash
docker compose stop
```

Start stopped services:

```bash
docker compose start
```

Restart services:

```bash
docker compose restart
```

Stop and remove containers and networks:

```bash
docker compose down
```

Do not add `-v` unless you intentionally want to delete the associated Docker volumes and their persistent data.

### Logs

All service logs:

```bash
docker compose logs -f
```

Magento PHP logs:

```bash
docker compose logs -f phpfpm
```

Database logs:

```bash
docker compose logs -f db
```

Nginx logs:

```bash
docker compose logs -f nginx
```

### Enter containers

Enter PHP container:

```bash
docker compose exec phpfpm bash
```

Enter database container:

```bash
docker compose exec db bash
```

Enter Redis container:

```bash
docker compose exec redis sh
```

### Image management

List images:

```bash
docker images
```

List running containers:

```bash
docker ps
```

List all containers:

```bash
docker ps -a
```

View disk usage:

```bash
docker system df
```

Remove unused Docker resources:

```bash
docker system prune
```

Review what will be removed before confirming. Avoid deleting persistent volumes.

# 23. Git and GitHub Commands

Clone the project:

```bash
git clone https://github.com/minhajpanjtan64/magento-react-storefront-docker.git
```

Enter the repository:

```bash
cd magento-react-storefront-docker
```

Check Git status:

```bash
git status
```

Check current branch:

```bash
git branch
```

Check remote:

```bash
git remote -v
```

Stage changes:

```bash
git add .
```

Review staged changes:

```bash
git status
```

Commit changes:

```bash
git commit -m "Update Magento deployment configuration"
```

Push changes:

```bash
git push origin main
```

Pull the latest changes:

```bash
git pull origin main
```

Never commit `.env`, `env.php`, passwords, private keys, or other secrets.

# 24. Troubleshooting

### Problem 1: Docker permission denied

Check group membership:

```bash
groups
```

If `docker` is missing:

```bash
sudo usermod -aG docker $USER
```

Then reconnect to SSH or run:

```bash
newgrp docker
```

### Problem 2: Containers are not starting

Check status:

```bash
docker compose ps -a
```

Check logs:

```bash
docker compose logs --tail=100
```

Inspect the service that failed before restarting it.

### Problem 3: OpenSearch exits or fails to start

Check the system setting:

```bash
sysctl vm.max_map_count
```

Set it if necessary:

```bash
sudo sysctl -w vm.max_map_count=262144
```

Check OpenSearch logs:

```bash
docker compose logs opensearch
```

Also check available memory:

```bash
free -h
```

### Problem 4: Database exits unexpectedly

Check logs:

```bash
docker compose logs db
```

Check available disk space:

```bash
df -h
```

Check available memory:

```bash
free -h
```

Do not delete the database volume as a troubleshooting shortcut.

### Problem 5: Magento returns HTTP 500

Inspect Magento logs:

```bash
docker compose exec phpfpm \
tail -n 100 var/log/exception.log
```

```bash
docker compose exec phpfpm \
tail -n 100 var/log/system.log
```

Inspect PHP container logs:

```bash
docker compose logs --tail=100 phpfpm
```

### Problem 6: Magento CSS or JavaScript is missing

Deploy static content:

```bash
docker compose exec -T phpfpm \
php bin/magento setup:static-content:deploy -f en_US
```

Flush cache:

```bash
docker compose exec -T phpfpm \
php bin/magento cache:flush
```

Check the Nginx configuration:

```bash
docker compose exec nginx nginx -t
```

### Problem 7: React storefront does not load

Check the React service:

```bash
docker compose ps store
```

Check its logs:

```bash
docker compose logs --tail=100 store
```

Check the storefront response:

```bash
curl -I http://localhost/store/
```

### Problem 8: Website does not open from the internet

Check Nginx:

```bash
docker compose ps nginx
```

Check local HTTP:

```bash
curl -I http://localhost/
```

Check that the EC2 security group allows inbound HTTP port 80.

### Problem 9: EC2 runs out of memory or disk

Check memory:

```bash
free -h
```

Check disk:

```bash
df -h
```

Check Docker disk usage:

```bash
docker system df
```

Increase EC2 resources or storage when necessary. Be careful with cleanup commands because database and search volumes contain persistent data.

# 25. Security Best Practices

- Keep `.env` out of GitHub.
- Keep `app/app/etc/env.php` out of GitHub.
- Use strong and unique database and administrator passwords.
- Never commit private SSH keys.
- Restrict SSH access to trusted IP addresses.
- Do not expose MariaDB, Redis, or OpenSearch ports publicly.
- Restrict Mailpit access.
- Use HTTPS in production.
- Enable Magento security protections, including two-factor authentication.
- Restrict access to the Magento Admin dashboard.
- Keep Ubuntu, Docker images, and application dependencies updated.
- Back up the database and media files.
- Do not use development security settings in production.

### Development vs Production

This repository is a development and learning deployment.

For production, additional work is required:

- HTTPS and secure cookies.
- Proper email delivery configuration.
- Production-mode Magento configuration.
- Secure OpenSearch configuration.
- Restricted administrative access.
- Automated backups.
- Monitoring and alerting.
- Regular security updates.

The development configuration may have OpenSearch security disabled and Magento two-factor authentication disabled. These settings must be reviewed and hardened before production use.

# 26. Maintenance and Data Backup

### Database backup

Create a backup directory:

```bash
mkdir -p backups
```

Export the Magento database:

```bash
docker compose exec -T db sh -c \
'exec mariadb-dump -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' \
> backups/magento-database.sql
```

Verify the backup file:

```bash
ls -lh backups/
```

### Restore a database backup

For a compatible existing database:

```bash
docker compose exec -T db sh -c \
'exec mariadb -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' \
< backups/magento-database.sql
```

Restoring overwrites database contents. Back up existing data before performing a restore.

Also back up important Magento media files and preserve the secure environment configuration separately.

Do not upload database backups or secret configuration files to a public GitHub repository.

### Restart after an EC2 reboot

Docker services can be configured with restart policies in Docker Compose. Check that the services have the appropriate restart policy.

Verify after reboot:

```bash
docker compose ps
```

# 27. Future Improvements

Potential improvements:

- Configure HTTPS using Let's Encrypt.
- Set up a production email provider.
- Add CI/CD using GitHub Actions.
- Add automated database and media backups.
- Introduce centralized logging.
- Add application monitoring.
- Improve product filtering and search.
- Implement and test a complete shopping cart and checkout.
- Add automated testing.
- Improve deployment scalability using AWS load balancing and Auto Scaling.

# 28. Author

**Syed Minhaj Panjtan**

# Magento 2.4.7 + React Storefront
## Complete Docker & AWS EC2 Deployment Guide

A full-stack e-commerce project using **Magento Open Source 2.4.7** as the backend and **React 18** as the storefront. The application is containerized using Docker Compose and deployed on an Ubuntu server hosted on AWS EC2.

This repository is also a practical DevOps demonstration covering Linux administration, Git, Docker, container networking, persistent volumes, Nginx reverse proxy, application configuration, and cloud deployment.

---

## Table of Contents

1. Project Overview
2. Architecture
3. Technology Stack
4. Project Directory Structure
5. Prerequisites
6. Launch an AWS EC2 Instance
7. Connect to Ubuntu Using SSH
8. Update Ubuntu
9. Install Docker and Docker Compose
10. Configure Linux for Magento and OpenSearch
11. Clone the GitHub Repository
12. Configure Environment Variables
13. Understand Docker Compose
14. Build Docker Images
15. Start the Containers
16. Install Magento
17. Configure and Build the React Storefront
18. Configure Magento Static Content
19. Configure File Permissions
20. Access the Application
21. Verify the Deployment
22. Useful Docker Commands
23. Git and GitHub Commands
24. Troubleshooting
25. Security Best Practices
26. Maintenance and Data Backup
27. Future Improvements
28. Author and References

---

# 1. Project Overview

The purpose of this project is to build and deploy a complete e-commerce application with separate backend and frontend components.

### Main Features

- Magento Open Source 2.4.7 backend.
- React-based storefront.
- Magento GraphQL API integration.
- Customer registration and login.
- Magento Admin dashboard.
- MariaDB database.
- OpenSearch product search.
- Redis caching and session management.
- Nginx reverse proxy.
- Mailpit for local email testing.
- Docker Compose orchestration.
- AWS EC2 hosting.

### Deployment Objectives

This project demonstrates how to:

- Containerize a full-stack application.
- Run multiple services using Docker Compose.
- Connect containers through an internal Docker network.
- Store database data using persistent Docker volumes.
- Configure Nginx as a reverse proxy.
- Deploy an application on AWS EC2.
- Manage application configuration through environment variables.
- Use Git and GitHub for version control.

# 2. Architecture

The application uses a multi-container architecture.

```text
                      INTERNET
                         |
                         |
                    AWS EC2
                    Port 80
                         |
                         v
                NGINX REVERSE PROXY
                         |
                +--------+--------+
                |                 |
                v                 v
         MAGENTO BACKEND     REACT STOREFRONT
                |                 |
             PHP-FPM            NGINX
                |
        +-------+--------+
        |       |        |
        v       v        v
     MariaDB OpenSearch Redis
        |
        v
   Persistent Volumes

              Mailpit
        Local Email Testing
```

### How the Architecture Works

1. A visitor accesses the application using the EC2 public IP.
2. Nginx receives the HTTP request on port 80.
3. Requests for `/store/` are forwarded to the React storefront.
4. Other Magento application requests are processed through PHP-FPM.
5. Magento communicates with MariaDB for database operations.
6. Magento uses OpenSearch for catalog search.
7. Redis handles caching and sessions.
8. Docker volumes preserve important service data.
9. Mailpit captures development emails when configured.

# 3. Technology Stack

| Technology | Version / Image | Purpose |
|---|---|---|
| Magento | 2.4.7 | E-commerce backend |
| PHP | 8.3 | Application runtime |
| React | 18 | Frontend |
| Vite | 5 | Frontend build tool |
| MariaDB | 10.6 | Database |
| OpenSearch | 2.12.0 | Search engine |
| Redis | 7.2 | Cache and sessions |
| Nginx | 1.25 / 1.27 | Web server and reverse proxy |
| Docker | 29.x | Containerization |
| Docker Compose | 2.x | Container orchestration |
| Ubuntu | 22.04 or later | Server operating system |
| AWS EC2 | Ubuntu instance | Cloud hosting |

The versions above describe this project's development configuration. Always check the compatibility of the exact Magento patch release before upgrading components.

Official Magento 2.4.7 release notes:
https://experienceleague.adobe.com/en/docs/commerce-operations/release/notes/magento-open-source/2-4-7

# 4. Project Directory Structure

```text
magento-react-storefront-docker/
│
├── app/
│   ├── app/
│   │   └── etc/
│   ├── bin/
│   ├── composer.json
│   ├── composer.lock
│   ├── pub/
│   └── ...
│
├── store/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── php/
│   ├── Dockerfile
│   └── magento.ini
│
├── nginx/
│   └── default.conf
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

### Explanation of Important Files

| File / Directory | Purpose |
|---|---|
| `docker-compose.yml` | Defines all Docker services, networks, volumes and environment configuration |
| `app/` | Magento application source code |
| `app/composer.json` | Defines Magento PHP dependencies |
| `app/composer.lock` | Locks the installed PHP dependency versions |
| `php/Dockerfile` | Builds the custom PHP-FPM image |
| `php/magento.ini` | Configures PHP settings |
| `nginx/default.conf` | Configures the main reverse proxy and Magento routing |
| `store/` | React storefront source code |
| `store/Dockerfile` | Builds and serves the React application |
| `store/nginx.conf` | Configures Nginx for the React application |
| `.env.example` | Example environment variables without real secrets |
| `.gitignore` | Prevents sensitive and generated files from being uploaded |

# 5. Prerequisites

Before beginning, you should understand the following basics:

- Linux terminal commands.
- Git and GitHub fundamentals.
- Docker images and containers.
- Docker Compose.
- Basic networking and ports.
- Environment variables.
- AWS EC2 and security groups.

### Recommended EC2 Resources

For a development deployment:

- Ubuntu 22.04 or 24.04.
- At least 8 GB RAM; 16 GB is preferable.
- At least 30 GB storage; more is recommended.
- An appropriate EC2 instance size for Magento and OpenSearch.

Magento and OpenSearch can be memory-intensive. A small instance may experience out-of-memory errors.

# 6. Launch an AWS EC2 Instance

1. Log in to the AWS Management Console.
2. Open EC2.
3. Select **Launch Instance**.
4. Enter a name, such as `Magento-Docker-Server`.
5. Select Ubuntu Server 22.04 or 24.04 LTS.
6. Select an instance type with sufficient memory.
7. Create or select a key pair.
8. Configure the root EBS volume with sufficient storage.
9. Configure the security group.

### Security Group Inbound Rules

| Type | Port | Source |
|---|---:|---|
| SSH | 22 | Your IP address only |
| HTTP | 80 | 0.0.0.0/0 |
| HTTPS | 443 | 0.0.0.0/0 |

Do not expose MariaDB, Redis, or OpenSearch publicly.

Mailpit's web interface should also remain restricted to trusted access.

After launching the instance, note its public IPv4 address.

# 7. Connect to Ubuntu Using SSH

From a Linux or macOS terminal:

```bash
chmod 400 your-key.pem
```

This restricts access to your private key.

Connect:

```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

Replace the key filename and IP address with your actual values.

For Windows, PuTTY can be used with a compatible `.ppk` private key.

# 8. Update Ubuntu

Update the package index:

```bash
sudo apt update
```

Upgrade installed packages:

```bash
sudo apt upgrade -y
```

Install basic utilities:

```bash
sudo apt install -y git curl wget unzip nano ca-certificates
```

Verify Git:

```bash
git --version
```

Check disk space:

```bash
df -h
```

Check memory:

```bash
free -h
```

**Why?** Keeping Ubuntu updated and checking available resources helps prevent installation and runtime problems.

# 9. Install Docker and Docker Compose

### Step 1: Remove conflicting packages

```bash
sudo apt remove -y docker.io docker-doc docker-compose podman-docker containerd runc
```

This removes potentially conflicting Docker packages installed from other sources. Skip this if you already have a working Docker installation you need to preserve.

### Step 2: Add Docker's official GPG key

```bash
sudo install -m 0755 -d /etc/apt/keyrings
```

```bash
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
-o /etc/apt/keyrings/docker.asc
```

```bash
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

### Step 3: Add the Docker repository

```bash
echo \
"deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
$(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

### Step 4: Install Docker Engine and Compose

```bash
sudo apt update
```

```bash
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

### Step 5: Start Docker

```bash
sudo systemctl enable --now docker
```

### Step 6: Allow the Ubuntu user to run Docker commands

```bash
sudo usermod -aG docker $USER
```

Refresh group membership:

```bash
newgrp docker
```

This avoids needing `sudo` before every Docker command.

### Step 7: Verify installation

```bash
docker --version
```

```bash
docker compose version
```

```bash
docker run hello-world
```

If the test succeeds, Docker is installed correctly.

Official Docker installation guide:
https://docs.docker.com/engine/install/ubuntu/

# 10. Configure Linux for Magento and OpenSearch

OpenSearch requires a higher virtual memory map limit.

Set it temporarily:

```bash
sudo sysctl -w vm.max_map_count=262144
```

Make it persistent:

```bash
echo "vm.max_map_count=262144" | \
sudo tee /etc/sysctl.d/99-magento.conf
```

Apply:

```bash
sudo sysctl --system
```

Redis memory overcommit can also be enabled:

```bash
sudo sysctl -w vm.overcommit_memory=1
```

Make it persistent:

```bash
echo "vm.overcommit_memory=1" | \
sudo tee /etc/sysctl.d/99-redis.conf
```

Verify:

```bash
sysctl vm.max_map_count
sysctl vm.overcommit_memory
```

Expected values:

```text
vm.max_map_count = 262144
vm.overcommit_memory = 1
```

# 11. Clone the GitHub Repository

Create a project directory if needed:

```bash
cd /home/ubuntu
```

Clone the repository:

```bash
git clone https://github.com/minhajpanjtan64/magento-react-storefront-docker.git
```

Enter the project directory:

```bash
cd magento-react-storefront-docker
```

Verify:

```bash
pwd
ls -la
```

**What does `git clone` do?**

It downloads the source code from GitHub into a new directory. You are now working with a copy of the project.

# 12. Configure Environment Variables

The project uses a `.env` file to keep configuration values separate from application code.

Create your local environment file:

```bash
cp .env.example .env
```

Protect it:

```bash
chmod 600 .env
```

Open it:

```bash
nano .env
```

Example configuration:

```env
BASE_URL=http://YOUR_EC2_PUBLIC_IP/

DB_ROOT_PASSWORD=CHANGE_TO_A_STRONG_PASSWORD
DB_NAME=magento
DB_USER=magento
DB_PASSWORD=CHANGE_TO_ANOTHER_STRONG_PASSWORD

ADMIN_FIRSTNAME=Store
ADMIN_LASTNAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_USER=storeadmin
ADMIN_PASSWORD=CHANGE_TO_A_STRONG_ADMIN_PASSWORD
ADMIN_URI=admin
```

Replace:

- `YOUR_EC2_PUBLIC_IP` with your EC2 public IP.
- Database passwords with strong unique passwords.
- Admin email with your own email.
- Admin password with a strong password.
- Admin URI with a private, non-obvious path.

Save and exit Nano:

- Press `Ctrl + O`.
- Press `Enter`.
- Press `Ctrl + X`.

Verify permissions:

```bash
ls -l .env
```

**Important:** Never upload `.env` or Magento's generated `app/app/etc/env.php` to GitHub. The `.gitignore` file is designed to exclude these files.

# 13. Understand Docker Compose

The `docker-compose.yml` file defines the services that make up the application.

This project uses:

| Service | Purpose |
|---|---|
| `db` | Stores Magento data in MariaDB |
| `opensearch` | Provides catalog search |
| `redis` | Provides caching and session storage |
| `phpfpm` | Executes Magento PHP code |
| `store` | Serves the React storefront |
| `nginx` | Routes incoming web requests |
| `mailpit` | Captures development emails |

### Important Docker Compose Concepts

**Image:** A packaged filesystem and configuration used to create containers.

**Container:** A running or stopped instance of an image.

**Volume:** Persistent storage that can survive container replacement.

**Network:** Allows containers to communicate with one another.

**Environment variables:** Supply configuration without hardcoding secrets into application files.

### Inspect the Compose configuration

```bash
docker compose config --services
```

This displays the services defined in the Compose file.

Validate the configuration:

```bash
docker compose config
```

Do not share the full resolved configuration publicly if it contains sensitive values.

# 14. Build Docker Images

Build the custom application images:

```bash
docker compose build
```

To force a fresh build:

```bash
docker compose build --no-cache
```

The build process uses:

- `php/Dockerfile` for the custom PHP-FPM image.
- `store/Dockerfile` for the React application.

Check available images:

```bash
docker images
```

**What happens here?**

Docker reads each Dockerfile, installs the required dependencies, and creates images that can be used to run containers.

# 15. Start the Containers

Start all services in the background:

```bash
docker compose up -d
```

The `-d` option runs containers in detached mode.

Check their status:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

View logs for one service:

```bash
docker compose logs -f nginx
```

Stop viewing logs with `Ctrl + C`. This does not stop the containers.

If a service fails, inspect its logs before continuing.

# 16. Install Magento

This section applies to a **fresh installation** with an empty database and no existing Magento `env.php`.

Do not repeat the installation command on an existing store.

### Step 1: Install Composer dependencies

Run:

```bash
docker compose exec phpfpm composer install
```

Composer reads `composer.json` and `composer.lock` and installs the required PHP packages.

### Step 2: Load environment variables in the Ubuntu shell

```bash
set -a
source .env
set +a
```

The `set -a` command exports the variables loaded from `.env` so they can be passed to the installation command.

### Step 3: Run Magento installation

```bash
docker compose exec phpfpm php bin/magento setup:install \
--base-url="$BASE_URL" \
--db-host=db \
--db-name="$DB_NAME" \
--db-user="$DB_USER" \
--db-password="$DB_PASSWORD" \
--admin-firstname="$ADMIN_FIRSTNAME" \
--admin-lastname="$ADMIN_LASTNAME" \
--admin-email="$ADMIN_EMAIL" \
--admin-user="$ADMIN_USER" \
--admin-password="$ADMIN_PASSWORD" \
--backend-frontname="$ADMIN_URI" \
--language=en_US \
--currency=USD \
--timezone=Asia/Karachi \
--use-rewrites=1 \
--search-engine=opensearch \
--opensearch-host=opensearch \
--opensearch-port=9200 \
--opensearch-index-prefix=magento2 \
--opensearch-timeout=15 \
--cache-backend=redis \
--cache-backend-redis-server=redis \
--cache-backend-redis-db=0 \
--page-cache=redis \
--page-cache-redis-server=redis \
--page-cache-redis-db=1 \
--session-save=redis \
--session-save-redis-host=redis \
--session-save-redis-port=6379 \
--session-save-redis-db=2
```

The service names `db`, `redis`, and `opensearch` are Docker Compose service names. Containers use these names to communicate through their internal network.

The command configures:

- Magento database connection.
- Administrator account.
- Admin URL path.
- Store language, currency, and timezone.
- OpenSearch integration.
- Redis cache.
- Redis page cache.
- Redis sessions.

Wait for the installer to finish successfully.

### Step 4: Check Magento installation

```bash
docker compose exec phpfpm php bin/magento --version
```

The installation creates the Magento environment configuration at:

```text
app/app/etc/env.php
```

This file contains sensitive configuration and must remain excluded from Git.

# 17. Configure and Build the React Storefront

The React storefront is located in:

```text
store/
```

Important files:

- `store/src/App.jsx`: Main React application.
- `store/src/main.jsx`: React entry point.
- `store/src/styles.css`: Storefront styling.
- `store/package.json`: JavaScript dependencies.
- `store/vite.config.js`: Vite configuration.
- `store/Dockerfile`: React build and serving process.
- `store/nginx.conf`: React Nginx configuration.

The project uses Magento GraphQL to retrieve store and product data.

Example GraphQL query:

```graphql
{
  storeConfig {
    store_name
  }
}
```

Example product query:

```graphql
{
  products(search: "") {
    items {
      sku
      name
      url_key
    }
  }
}
```

The React application makes its requests through the Magento endpoint:

```text
/graphql
```

The storefront is served at:

```text
/store/
```

Build and start the React service:

```bash
docker compose build store
docker compose up -d store
```

The Dockerfile handles the frontend dependency installation and production build.

# 18. Configure Magento Static Content

Magento generates CSS, JavaScript, and other static assets.

Deploy the English locale:

```bash
docker compose exec -T phpfpm \
php bin/magento setup:static-content:deploy -f en_US
```

Flush Magento cache:

```bash
docker compose exec -T phpfpm \
php bin/magento cache:flush
```

Verify generated CSS files:

```bash
docker compose exec phpfpm \
ls -lh pub/static/frontend/Magento/luma/en_US/css/
```

The Nginx configuration must correctly handle Magento static paths, including versioned URLs such as:

```text
/static/version123456/frontend/...
```

The main Nginx configuration in `nginx/default.conf` contains the routing rules for Magento and React.

# 19. Configure File Permissions

Magento needs write access to specific runtime directories.

The following commands are based on this project's Ubuntu UID and PHP-FPM user configuration.

From the project root:

```bash
docker compose exec -T phpfpm \
chown -R 1000:33 var generated pub/static pub/media app/etc
```

Set directory permissions:

```bash
docker compose exec -T phpfpm sh -c '
find var generated pub/static pub/media app/etc \
-type d -exec chmod 2775 {} \;
'
```

Set file permissions:

```bash
docker compose exec -T phpfpm sh -c '
find var generated pub/static pub/media app/etc \
-type f -exec chmod 664 {} \;
'
```

Protect Magento environment configuration:

```bash
docker compose exec -T phpfpm \
chmod 640 app/etc/env.php
```

Test whether PHP-FPM can write to the Magento log directory:

```bash
docker compose exec -T --user www-data phpfpm php -r '
file_put_contents("var/log/permission-test.log", "OK");
unlink("var/log/permission-test.log");
echo "Write permission test passed\n";
'
```

Do not use unrestricted permissions such as `chmod -R 777` as a permanent solution.

# 20. Access the Application

Replace `YOUR_EC2_PUBLIC_IP` with your current EC2 public IP.

| Application | URL |
|---|---|
| Magento Homepage | `http://YOUR_EC2_PUBLIC_IP/` |
| React Storefront | `http://YOUR_EC2_PUBLIC_IP/store/` |
| Customer Login | `http://YOUR_EC2_PUBLIC_IP/customer/account/login/` |
| Customer Registration | `http://YOUR_EC2_PUBLIC_IP/customer/account/create/` |
| Magento Admin | `http://YOUR_EC2_PUBLIC_IP/YOUR_ADMIN_URI/` |
| Magento GraphQL | `http://YOUR_EC2_PUBLIC_IP/graphql` |
| Mailpit | `http://YOUR_EC2_PUBLIC_IP:8025/` |

Mailpit's URL works only when the service is running and access is permitted. Do not expose it publicly in a production deployment.

# 21. Verify the Deployment

Run these commands from the project root.

### Check all Docker containers

```bash
docker compose ps
```

All required services should be running.

### Check Magento Homepage

```bash
curl -I http://localhost/
```

An HTTP 200 response indicates the endpoint responded successfully.

### Check Customer Login

```bash
curl -I http://localhost/customer/account/login/
```

### Check Customer Registration

```bash
curl -I http://localhost/customer/account/create/
```

### Check React Storefront

```bash
curl -I http://localhost/store/
```

### Check Magento GraphQL

```bash
curl -sS -X POST http://localhost/graphql \
-H "Content-Type: application/json" \
-d '{"query":"{ storeConfig { store_name } }"}'
```

Expected response structure:

```json
{
  "data": {
    "storeConfig": {
      "store_name": "Default Store View"
    }
  }
}
```

### Check MariaDB

```bash
docker compose exec db mariadb-admin ping \
-h localhost -uroot \
-p"$(grep '^DB_ROOT_PASSWORD=' .env | cut -d '=' -f2-)" \
--silent
```

### Check Redis

```bash
docker compose exec redis redis-cli ping
```

Expected:

```text
PONG
```

### Check OpenSearch

```bash
docker compose exec opensearch \
curl -s http://localhost:9200
```

It should return JSON containing the OpenSearch cluster information.

### Check Nginx configuration

```bash
docker compose exec nginx nginx -t
```

Expected:

```text
syntax is ok
test is successful
```

**Important:** An HTTP 200 response confirms that a route responds. It does not by itself prove that product images, CSS, GraphQL product data, cart, or checkout work. Test these features in the browser as well.

# 22. Useful Docker Commands

### Container management

Start all services:

```bash
docker compose up -d
```

Stop services:

```bash
docker compose stop
```

Start stopped services:

```bash
docker compose start
```

Restart services:

```bash
docker compose restart
```

Stop and remove containers and networks:

```bash
docker compose down
```

Do not add `-v` unless you intentionally want to delete the associated Docker volumes and their persistent data.

### Logs

All service logs:

```bash
docker compose logs -f
```

Magento PHP logs:

```bash
docker compose logs -f phpfpm
```

Database logs:

```bash
docker compose logs -f db
```

Nginx logs:

```bash
docker compose logs -f nginx
```

### Enter containers

Enter PHP container:

```bash
docker compose exec phpfpm bash
```

Enter database container:

```bash
docker compose exec db bash
```

Enter Redis container:

```bash
docker compose exec redis sh
```

### Image management

List images:

```bash
docker images
```

List running containers:

```bash
docker ps
```

List all containers:

```bash
docker ps -a
```

View disk usage:

```bash
docker system df
```

Remove unused Docker resources:

```bash
docker system prune
```

Review what will be removed before confirming. Avoid deleting persistent volumes.

# 23. Git and GitHub Commands

Clone the project:

```bash
git clone https://github.com/minhajpanjtan64/magento-react-storefront-docker.git
```

Enter the repository:

```bash
cd magento-react-storefront-docker
```

Check Git status:

```bash
git status
```

Check current branch:

```bash
git branch
```

Check remote:

```bash
git remote -v
```

Stage changes:

```bash
git add .
```

Review staged changes:

```bash
git status
```

Commit changes:

```bash
git commit -m "Update Magento deployment configuration"
```

Push changes:

```bash
git push origin main
```

Pull the latest changes:

```bash
git pull origin main
```

Never commit `.env`, `env.php`, passwords, private keys, or other secrets.

# 24. Troubleshooting

### Problem 1: Docker permission denied

Check group membership:

```bash
groups
```

If `docker` is missing:

```bash
sudo usermod -aG docker $USER
```

Then reconnect to SSH or run:

```bash
newgrp docker
```

### Problem 2: Containers are not starting

Check status:

```bash
docker compose ps -a
```

Check logs:

```bash
docker compose logs --tail=100
```

Inspect the service that failed before restarting it.

### Problem 3: OpenSearch exits or fails to start

Check the system setting:

```bash
sysctl vm.max_map_count
```

Set it if necessary:

```bash
sudo sysctl -w vm.max_map_count=262144
```

Check OpenSearch logs:

```bash
docker compose logs opensearch
```

Also check available memory:

```bash
free -h
```

### Problem 4: Database exits unexpectedly

Check logs:

```bash
docker compose logs db
```

Check available disk space:

```bash
df -h
```

Check available memory:

```bash
free -h
```

Do not delete the database volume as a troubleshooting shortcut.

### Problem 5: Magento returns HTTP 500

Inspect Magento logs:

```bash
docker compose exec phpfpm \
tail -n 100 var/log/exception.log
```

```bash
docker compose exec phpfpm \
tail -n 100 var/log/system.log
```

Inspect PHP container logs:

```bash
docker compose logs --tail=100 phpfpm
```

### Problem 6: Magento CSS or JavaScript is missing

Deploy static content:

```bash
docker compose exec -T phpfpm \
php bin/magento setup:static-content:deploy -f en_US
```

Flush cache:

```bash
docker compose exec -T phpfpm \
php bin/magento cache:flush
```

Check the Nginx configuration:

```bash
docker compose exec nginx nginx -t
```

### Problem 7: React storefront does not load

Check the React service:

```bash
docker compose ps store
```

Check its logs:

```bash
docker compose logs --tail=100 store
```

Check the storefront response:

```bash
curl -I http://localhost/store/
```

### Problem 8: Website does not open from the internet

Check Nginx:

```bash
docker compose ps nginx
```

Check local HTTP:

```bash
curl -I http://localhost/
```

Check that the EC2 security group allows inbound HTTP port 80.

### Problem 9: EC2 runs out of memory or disk

Check memory:

```bash
free -h
```

Check disk:

```bash
df -h
```

Check Docker disk usage:

```bash
docker system df
```

Increase EC2 resources or storage when necessary. Be careful with cleanup commands because database and search volumes contain persistent data.

# 25. Security Best Practices

- Keep `.env` out of GitHub.
- Keep `app/app/etc/env.php` out of GitHub.
- Use strong and unique database and administrator passwords.
- Never commit private SSH keys.
- Restrict SSH access to trusted IP addresses.
- Do not expose MariaDB, Redis, or OpenSearch ports publicly.
- Restrict Mailpit access.
- Use HTTPS in production.
- Enable Magento security protections, including two-factor authentication.
- Restrict access to the Magento Admin dashboard.
- Keep Ubuntu, Docker images, and application dependencies updated.
- Back up the database and media files.
- Do not use development security settings in production.

### Development vs Production

This repository is a development and learning deployment.

For production, additional work is required:

- HTTPS and secure cookies.
- Proper email delivery configuration.
- Production-mode Magento configuration.
- Secure OpenSearch configuration.
- Restricted administrative access.
- Automated backups.
- Monitoring and alerting.
- Regular security updates.

The development configuration may have OpenSearch security disabled and Magento two-factor authentication disabled. These settings must be reviewed and hardened before production use.

# 26. Maintenance and Data Backup

### Database backup

Create a backup directory:

```bash
mkdir -p backups
```

Export the Magento database:

```bash
docker compose exec -T db sh -c \
'exec mariadb-dump -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' \
> backups/magento-database.sql
```

Verify the backup file:

```bash
ls -lh backups/
```

### Restore a database backup

For a compatible existing database:

```bash
docker compose exec -T db sh -c \
'exec mariadb -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' \
< backups/magento-database.sql
```

Restoring overwrites database contents. Back up existing data before performing a restore.

Also back up important Magento media files and preserve the secure environment configuration separately.

Do not upload database backups or secret configuration files to a public GitHub repository.

### Restart after an EC2 reboot

Docker services can be configured with restart policies in Docker Compose. Check that the services have the appropriate restart policy.

Verify after reboot:

```bash
docker compose ps
```

# 27. Future Improvements

Potential improvements:

- Configure HTTPS using Let's Encrypt.
- Set up a production email provider.
- Add CI/CD using GitHub Actions.
- Add automated database and media backups.
- Introduce centralized logging.
- Add application monitoring.
- Improve product filtering and search.
- Implement and test a complete shopping cart and checkout.
- Add automated testing.
- Improve deployment scalability using AWS load balancing and Auto Scaling.

# 28. Author

**Syed Minhaj Panjtan**

GitHub: https://github.com/minhajpanjtan64

Project Repository:

https://github.com/minhajpanjtan64/magento-react-storefront-docker

---

## References

- Magento Open Source 2.4.7 Release Notes: https://experienceleague.adobe.com/en/docs/commerce-operations/release/notes/magento-open-source/2-4-7
- Magento System Requirements: https://experienceleague.adobe.com/en/docs/commerce-operations/installation-guide/system-requirements
- Docker Engine Installation: https://docs.docker.com/engine/install/ubuntu/
- Docker Compose Documentation: https://docs.docker.com/compose/
- AWS EC2 Documentation: https://docs.aws.amazon.com/ec2/

---

**Project Summary**

This project demonstrates the deployment of a full-stack e-commerce application using Magento, React, Docker Compose, and AWS EC2. It combines application development with practical DevOps skills, including Linux administration, containerization, networking, environment configuration, reverse proxy setup, persistent storage, and cloud hosting.
