# CloudSQL Module - PostgreSQL Database
# Creates the database infrastructure for Village Marketplace

# Random password for database
resource "random_password" "db_password" {
  length  = 16
  special = true
}

# CloudSQL Instance
resource "google_sql_database_instance" "main" {
  name             = "village-marketplace-${var.environment}"
  database_version = var.db_version
  region           = var.region

  settings {
    tier              = var.db_tier
    availability_type = var.environment == "production" ? "REGIONAL" : "ZONAL"
    disk_type         = "PD_SSD"
    disk_size         = var.environment == "production" ? 100 : 20

    backup_configuration {
      enabled                        = true
      start_time                     = "03:00"
      point_in_time_recovery_enabled = var.environment == "production"
      backup_retention_settings {
        retained_backups = 7
        retention_unit   = "COUNT"
      }
    }

    ip_configuration {
      ipv4_enabled    = false
      private_network = var.network_id
      require_ssl     = true
    }

    database_flags {
      name  = "log_statement"
      value = "all"
    }

    database_flags {
      name  = "log_min_duration_statement"
      value = "1000"
    }

    user_labels = var.labels
  }

  deletion_protection = var.environment == "production" ? true : false

  depends_on = [
    google_project_service.sql_service,
    google_service_networking_connection.private_vpc_connection
  ]
}

# Database user
resource "google_sql_user" "main" {
  name     = "village-marketplace"
  instance = google_sql_database_instance.main.name
  password = random_password.db_password.result
}

# Main application database
resource "google_sql_database" "main" {
  name     = "village_marketplace_${var.environment}"
  instance = google_sql_database_instance.main.name
}

# Additional databases for microservices
resource "google_sql_database" "auth_db" {
  name     = "auth_service_${var.environment}"
  instance = google_sql_database_instance.main.name
}

resource "google_sql_database" "product_db" {
  name     = "product_service_${var.environment}"
  instance = google_sql_database_instance.main.name
}

resource "google_sql_database" "user_db" {
  name     = "user_service_${var.environment}"
  instance = google_sql_database_instance.main.name
}

# Private Service Connection for CloudSQL
resource "google_service_networking_connection" "private_vpc_connection" {
  network                 = var.network_id
  service                 = "servicenetworking.googleapis.com"
  reserved_peering_ranges = [google_compute_global_address.private_ip_address.name]
}

# Reserved IP range for private services
resource "google_compute_global_address" "private_ip_address" {
  name          = "private-ip-address-${var.environment}"
  purpose       = "VPC_PEERING"
  address_type  = "INTERNAL"
  prefix_length = 24
  network       = var.network_id
}

# Secret Manager for database credentials
resource "google_secret_manager_secret" "db_password" {
  secret_id = "db-password-${var.environment}"

  replication {
    automatic = true
  }

  depends_on = [google_project_service.secretmanager_service]
}

resource "google_secret_manager_secret_version" "db_password" {
  secret      = google_secret_manager_secret.db_password.id
  secret_data = random_password.db_password.result
}

# Enable required APIs
resource "google_project_service" "sql_service" {
  service = "sqladmin.googleapis.com"

  disable_dependent_services = true
}

resource "google_project_service" "secretmanager_service" {
  service = "secretmanager.googleapis.com"

  disable_dependent_services = true
}