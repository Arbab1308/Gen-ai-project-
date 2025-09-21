# Village Marketplace Infrastructure
# Main Terraform configuration file

locals {
  common_labels = {
    project     = var.app_name
    environment = var.environment
    managed_by  = "terraform"
  }
}

# Network Module
module "network" {
  source = "./modules/network"

  project_id   = var.project_id
  region       = var.region
  environment  = var.environment
  network_name = var.network_name
  labels       = local.common_labels
}

# CloudSQL Database Module
module "cloudsql" {
  source = "./modules/cloudsql"

  project_id   = var.project_id
  region       = var.region
  environment  = var.environment
  db_tier      = var.db_tier
  db_version   = var.db_version
  network_id   = module.network.network_id
  subnet_id    = module.network.private_subnet_id
  labels       = local.common_labels

  depends_on = [module.network]
}

# Cloud Run Services Module
module "cloudrun" {
  source = "./modules/cloudrun"

  project_id    = var.project_id
  region        = var.region
  environment   = var.environment
  cpu_limit     = var.cpu_limit
  memory_limit  = var.memory_limit
  max_scale     = var.max_scale
  db_connection = module.cloudsql.connection_string
  vpc_connector = module.network.vpc_connector_name
  labels        = local.common_labels

  depends_on = [module.network, module.cloudsql]
}

# Vertex AI Module
module "vertexai" {
  source = "./modules/vertexai"

  project_id  = var.project_id
  region      = var.region
  environment = var.environment
  labels      = local.common_labels
}