# Cloud Run Module - Containerized Services
# Creates the serverless compute infrastructure for Village Marketplace

# API Gateway Service
resource "google_cloud_run_service" "api_service" {
  name     = "village-marketplace-api-${var.environment}"
  location = var.region

  template {
    spec {
      containers {
        image = "gcr.io/${var.project_id}/village-marketplace-api:latest"
        
        resources {
          limits = {
            cpu    = var.cpu_limit
            memory = var.memory_limit
          }
        }

        env {
          name  = "NODE_ENV"
          value = var.environment
        }

        env {
          name  = "DATABASE_URL"
          value = var.db_connection
        }

        env {
          name  = "PORT"
          value = "8080"
        }

        ports {
          container_port = 8080
        }
      }

      container_concurrency = 80
      timeout_seconds       = 300
      service_account_name  = google_service_account.api_service.email
    }

    metadata {
      labels = var.labels
      annotations = {
        "autoscaling.knative.dev/maxScale"      = var.max_scale
        "run.googleapis.com/vpc-access-connector" = var.vpc_connector
        "run.googleapis.com/vpc-access-egress"    = "private-ranges-only"
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }

  depends_on = [google_project_service.run_service]
}

# Web Frontend Service (Next.js)
resource "google_cloud_run_service" "web_service" {
  name     = "village-marketplace-web-${var.environment}"
  location = var.region

  template {
    spec {
      containers {
        image = "gcr.io/${var.project_id}/village-marketplace-web:latest"
        
        resources {
          limits = {
            cpu    = var.cpu_limit
            memory = var.memory_limit
          }
        }

        env {
          name  = "NODE_ENV"
          value = var.environment
        }

        env {
          name  = "NEXT_PUBLIC_API_URL"
          value = google_cloud_run_service.api_service.status[0].url
        }

        env {
          name  = "PORT"
          value = "3000"
        }

        ports {
          container_port = 3000
        }
      }

      container_concurrency = 100
      timeout_seconds       = 60
      service_account_name  = google_service_account.web_service.email
    }

    metadata {
      labels = var.labels
      annotations = {
        "autoscaling.knative.dev/maxScale" = var.max_scale
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }

  depends_on = [google_project_service.run_service]
}

# ML Inference Service
resource "google_cloud_run_service" "ml_service" {
  name     = "village-marketplace-ml-${var.environment}"
  location = var.region

  template {
    spec {
      containers {
        image = "gcr.io/${var.project_id}/village-marketplace-ml:latest"
        
        resources {
          limits = {
            cpu    = "2000m"
            memory = "4Gi"
          }
        }

        env {
          name  = "ENVIRONMENT"
          value = var.environment
        }

        env {
          name  = "PORT"
          value = "8080"
        }

        ports {
          container_port = 8080
        }
      }

      container_concurrency = 10
      timeout_seconds       = 900
      service_account_name  = google_service_account.ml_service.email
    }

    metadata {
      labels = var.labels
      annotations = {
        "autoscaling.knative.dev/maxScale"      = "5"
        "run.googleapis.com/vpc-access-connector" = var.vpc_connector
        "run.googleapis.com/vpc-access-egress"    = "private-ranges-only"
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }

  depends_on = [google_project_service.run_service]
}

# Service Accounts
resource "google_service_account" "api_service" {
  account_id   = "api-service-${var.environment}"
  display_name = "API Service Account"
  description  = "Service account for Village Marketplace API service"
}

resource "google_service_account" "web_service" {
  account_id   = "web-service-${var.environment}"
  display_name = "Web Service Account"
  description  = "Service account for Village Marketplace web service"
}

resource "google_service_account" "ml_service" {
  account_id   = "ml-service-${var.environment}"
  display_name = "ML Service Account"
  description  = "Service account for Village Marketplace ML service"
}

# IAM bindings for API service
resource "google_project_iam_member" "api_service_sql" {
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.api_service.email}"
}

resource "google_project_iam_member" "api_service_secret" {
  project = var.project_id
  role    = "roles/secretmanager.secretAccessor"
  member  = "serviceAccount:${google_service_account.api_service.email}"
}

# IAM bindings for ML service
resource "google_project_iam_member" "ml_service_vertex" {
  project = var.project_id
  role    = "roles/aiplatform.user"
  member  = "serviceAccount:${google_service_account.ml_service.email}"
}

resource "google_project_iam_member" "ml_service_storage" {
  project = var.project_id
  role    = "roles/storage.objectViewer"
  member  = "serviceAccount:${google_service_account.ml_service.email}"
}

# IAM policy for public access (adjust as needed)
resource "google_cloud_run_service_iam_member" "web_public" {
  location = google_cloud_run_service.web_service.location
  project  = google_cloud_run_service.web_service.project
  service  = google_cloud_run_service.web_service.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}

resource "google_cloud_run_service_iam_member" "api_public" {
  location = google_cloud_run_service.api_service.location
  project  = google_cloud_run_service.api_service.project
  service  = google_cloud_run_service.api_service.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# Enable required APIs
resource "google_project_service" "run_service" {
  service = "run.googleapis.com"

  disable_dependent_services = true
}