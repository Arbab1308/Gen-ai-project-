# Infrastructure Outputs

# Network Outputs
output "network_id" {
  description = "The ID of the VPC network"
  value       = module.network.network_id
}

output "network_name" {
  description = "The name of the VPC network"
  value       = module.network.network_name
}

output "private_subnet_id" {
  description = "The ID of the private subnet"
  value       = module.network.private_subnet_id
}

output "public_subnet_id" {
  description = "The ID of the public subnet"
  value       = module.network.public_subnet_id
}

# Database Outputs
output "database_connection_string" {
  description = "The CloudSQL database connection string"
  value       = module.cloudsql.connection_string
  sensitive   = true
}

output "database_ip" {
  description = "The private IP address of the CloudSQL instance"
  value       = module.cloudsql.private_ip
}

# Cloud Run Outputs
output "api_service_url" {
  description = "The URL of the API service"
  value       = module.cloudrun.api_service_url
}

output "web_service_url" {
  description = "The URL of the web service"
  value       = module.cloudrun.web_service_url
}

# Vertex AI Outputs
output "vertex_ai_endpoint" {
  description = "The Vertex AI endpoint for ML services"
  value       = module.vertexai.endpoint_url
}