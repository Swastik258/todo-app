# MERN Todo App

A full-stack Todo application using MongoDB, Express, React (Vite), Node.js, and Tailwind CSS, with container and DevOps deployment guidance.

## Tech Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express + Mongoose
- Database: MongoDB
- Containerization: Docker + Docker Compose
- Orchestration: Kubernetes
- IaC: Terraform
- Configuration Management: Ansible
- CI/CD: Jenkins

## Repository Structure
- `client/` React frontend
- `server/` Express backend
- `docker-compose.yml` Local multi-container orchestration

## Features
- Create, view, update, and delete todos
- MongoDB persistence
- Backend health endpoint with DB status
- Docker-ready frontend/backend/database setup

## Prerequisites
- Node.js 20+
- npm 10+
- MongoDB (local) or Docker Desktop
- Optional for DevOps sections: `kubectl`, `helm`, Terraform, Ansible, Jenkins

## Local Development
1. Start backend:
```bash
cd server
npm install
copy .env.example .env
npm run dev
```
2. Start frontend:
```bash
cd client
npm install
copy .env.example .env
npm run dev
```
3. Open app:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## Environment Variables
`server/.env`
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/todoapp
```

`client/.env`
```env
VITE_API_URL=/api
```

## API Endpoints
- `GET /api/health`
- `GET /api/todos`
- `POST /api/todos`
- `PUT /api/todos/:id`
- `DELETE /api/todos/:id`

## Docker Usage
1. Build and run complete stack:
```bash
docker compose up --build -d
```
2. Access services:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- MongoDB: `mongodb://127.0.0.1:27017/todoapp`
- Mongo Express: `http://localhost:8081`
3. Stop stack:
```bash
docker compose down
```

## Kubernetes (Deployment Guide)
Use this flow when moving from local Docker to a cluster:
1. Push frontend/backend images to a registry.
2. Create Kubernetes `Deployment` and `Service` for:
- `frontend`
- `backend`
- `mongodb` (or use managed MongoDB service)
3. Add `ConfigMap` and `Secret`:
- `PORT`
- `MONGO_URI`
- `VITE_API_URL` (if needed at build/runtime strategy)
4. Expose frontend with `Ingress` or `LoadBalancer`.
5. Apply resources:
```bash
kubectl apply -f k8s/
```

Suggested `k8s/` files:
- `k8s/frontend-deployment.yaml`
- `k8s/frontend-service.yaml`
- `k8s/backend-deployment.yaml`
- `k8s/backend-service.yaml`
- `k8s/mongodb-statefulset.yaml`
- `k8s/mongodb-service.yaml`
- `k8s/ingress.yaml`

## Terraform (Infrastructure Guide)
Use Terraform to provision cloud resources before Kubernetes deployment:
1. Provision network, Kubernetes cluster, container registry, and storage.
2. Export outputs for kubeconfig/registry URLs.
3. Deploy app manifests/Helm after infra is ready.

Typical Terraform modules:
- `infra/terraform/modules/network`
- `infra/terraform/modules/k8s-cluster`
- `infra/terraform/modules/container-registry`
- `infra/terraform/modules/monitoring`

Run pattern:
```bash
cd infra/terraform
terraform init
terraform plan
terraform apply
```

## Ansible (Configuration Guide)
Use Ansible for VM/server provisioning or post-provision setup:
1. Install Docker, kubectl, and runtime dependencies.
2. Configure OS/firewall/users.
3. Deploy or update app services.

Typical layout:
- `infra/ansible/inventory.ini`
- `infra/ansible/playbooks/bootstrap.yml`
- `infra/ansible/playbooks/deploy.yml`

Run pattern:
```bash
ansible-playbook -i infra/ansible/inventory.ini infra/ansible/playbooks/bootstrap.yml
ansible-playbook -i infra/ansible/inventory.ini infra/ansible/playbooks/deploy.yml
```

## Jenkins (CI/CD Guide)
Recommended pipeline stages:
1. Checkout
2. Install dependencies
3. Lint/test
4. Build frontend/backend
5. Build Docker images
6. Push images to registry
7. Deploy to Kubernetes

Use Jenkins credentials for:
- Container registry auth
- Kubernetes deploy auth
- Optional Terraform cloud credentials

Suggested pipeline file:
- `Jenkinsfile`

## Health and Validation
- Backend health: `http://localhost:5000/api/health`
- Validate todos API:
```bash
curl http://localhost:5000/api/todos
```

## Troubleshooting
- `EADDRINUSE:5000`: stop duplicate backend process and restart once.
- Frontend cannot reach backend: confirm `VITE_PROXY_TARGET` in Docker Compose.
- Mongo connection errors: verify `MONGO_URI` and Mongo container health.
