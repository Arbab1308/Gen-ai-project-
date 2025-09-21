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

variable "network_id" {
  description = "The VPC network ID"
  type        = string
}

variable "subnet_id" {
  description = "The subnet ID"
  type        = string
}

variable "labels" {
  description = "Labels to apply to resources"
  type        = map(string)
  default     = {}
}