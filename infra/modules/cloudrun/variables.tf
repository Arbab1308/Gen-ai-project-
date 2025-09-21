variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "region" {
  description = "The GCP region"
  type        = string
}

variable "environment" {
  description = "The environment name"
  type        = string
}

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

variable "db_connection" {
  description = "Database connection string"
  type        = string
  sensitive   = true
}

variable "vpc_connector" {
  description = "VPC connector for private network access"
  type        = string
}

variable "labels" {
  description = "Labels to apply to resources"
  type        = map(string)
  default     = {}
}