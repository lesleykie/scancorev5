#!/bin/bash

# Repository setup script
echo "Setting up ScanCore repository..."

# Required repository secrets (set these in GitHub Settings > Secrets and variables > Actions)
echo "Please set the following secrets in your GitHub repository:"
echo "1. POSTGRES_PASSWORD - Database password"
echo "2. JWT_SECRET - JWT signing secret"
echo "3. DOCKER_REGISTRY_TOKEN - If using external registry"

# Branch protection rules (configure via GitHub UI or API)
echo "Recommended branch protection rules for 'main' branch:"
echo "- Require pull request reviews before merging"
echo "- Require status checks to pass before merging"
echo "- Require branches to be up to date before merging"
echo "- Include administrators in restrictions"

# Environment setup
echo "Create the following environments in GitHub:"
echo "1. staging - for staging deployments"
echo "2. production - for production deployments (with required reviewers)"

echo "Repository setup complete!"
