# Project Configuration
variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "region" {
  description = "The GCP region for resources"
  type        = string
  default     = "us-central1"
}

variable "zone" {
  description = "The GCP zone for resources"
  type        = string
  default     = "us-central1-a"
}

# Environment Configuration
variable "environment" {
  description = "The environment name (dev, staging, production)"
  type        = string
  default     = "dev"
}

# Application Configuration
variable "app_name" {
  description = "The application name"
  type        = string
  default     = "village-marketplace"
}

# Network Configuration
variable "network_name" {
  description = "The VPC network name"
  type        = string
  default     = "village-marketplace-vpc"
}

# Database Configuration
variable "db_tier" {
  description = "The CloudSQL instance tier"
  type        = string
  default     = "db-f1-micro"
}

variable "db_version" {
  description = "The PostgreSQL version"
  type        = string
  default     = "POSTGRES_15"
}

# Cloud Run Configuration
variable "cpu_limit" {
  description = "CPU limit for Cloud Run services"
  type        = string
  default     = "1000m"
}

variable "memory_limit" {
  description = "Memory limit for Cloud Run services"
  type        = string
  default     = "2Gi"
}

variable "max_scale" {
  description = "Maximum number of Cloud Run instances"
  type        = number
  default     = 10
}