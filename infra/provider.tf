terraform {
  required_version = ">= 1.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 5.0"
    }
  }

  # Remote backend configuration for storing Terraform state
  # Replace with your actual GCS bucket details
  backend "gcs" {
    bucket = "village-marketplace-terraform-state"
    prefix = "terraform/state"
  }
}

# Configure the Google Cloud Provider
provider "google" {
  project = var.project_id
  region  = var.region
  zone    = var.zone
}

# Configure the Google Cloud Provider (Beta)
provider "google-beta" {
  project = var.project_id
  region  = var.region
  zone    = var.zone
}